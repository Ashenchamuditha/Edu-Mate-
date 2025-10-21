package com.eduguard.eduguard_backend.service;

import com.eduguard.eduguard_backend.ragDTO.ChatHistoryListResponse;
import com.eduguard.eduguard_backend.ragDTO.ChatHistoryResponseRag;
import com.eduguard.eduguard_backend.ragDTO.ChatRecieveResponse;
import com.eduguard.eduguard_backend.ragDTO.ChatSendRequest;
import com.eduguard.eduguard_backend.ragDTO.CreateCourseRequest;
import com.eduguard.eduguard_backend.ragDTO.PdfPathResponse;
import com.eduguard.eduguard_backend.ragDTO.ProcessingStatusResponse;
import com.eduguard.eduguard_backend.repository.LecturerRepository;
import com.eduguard.eduguard_backend.repository.StudentRepository;
import com.eduguard.eduguard_backend.repository.UserRepository;
import com.eduguard.eduguard_backend.utils.MultipartInputStreamFileResource;
import com.eduguard.eduguard_backend.model.Student;



import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class RagService {

   

    private static final Logger logger = LoggerFactory.getLogger(RagService.class);

    @Value("${ragservice.api.url}")
    private String apiUrl;

    private final RestTemplate restTemplate;
    private final StudentRepository studentRepository;

    public RagService(RestTemplate restTemplate, StudentRepository studentRepository) {
        this.restTemplate = restTemplate;
        this.studentRepository = studentRepository;
    }

    public <T, R> R postToRagApi(String path, T requestBody, Class<R> responseType) {
        logger.info("Sending POST to RAG API: {}", path);

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<T> requestEntity = new HttpEntity<>(requestBody, headers);

            ResponseEntity<R> response = restTemplate.exchange(
                    apiUrl + path,
                    HttpMethod.POST,
                    requestEntity,
                    responseType
            );

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                logger.info("Successful response from RAG API: {}", path);
                return response.getBody();
            } else {
                logger.error("Unexpected response from RAG API: {}", response.getStatusCode());
            }

        } catch (HttpClientErrorException e) {
            logger.error("Client error from RAG API: {}", e.getMessage(), e);
        } catch (RestClientException e) {
            logger.error("REST client error when calling RAG API: {}", e.getMessage(), e);
        } catch (Exception e) {
            logger.error("Unexpected error from RAG API", e);
        }

        logger.warn("Returning null due to RAG API failure: {}", path);
        return null;
    }

    public <R> R getFromRagApi(String path, Class<R> responseType) {
    logger.info("Sending GET request to RAG API: {}", path);

    try {
        HttpHeaders headers = new HttpHeaders();
        headers.setAccept(Collections.singletonList(MediaType.APPLICATION_JSON));

        HttpEntity<Void> requestEntity = new HttpEntity<>(headers);

        ResponseEntity<R> response = restTemplate.exchange(
                apiUrl + path,
                HttpMethod.GET,
                requestEntity,
                responseType
        );

        if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
            logger.info("Successful GET response from RAG API: {}", path);
            return response.getBody();
        } else {
            logger.error("Unexpected status from RAG API GET: {}", response.getStatusCode());
        }

    } catch (HttpClientErrorException e) {
        logger.error("Client error from RAG API GET: {}", e.getMessage(), e);
    } catch (RestClientException e) {
        logger.error("REST client error during GET from RAG API: {}", e.getMessage(), e);
    } catch (Exception e) {
        logger.error("Unexpected error during GET from RAG API", e);
    }

    logger.warn("Returning null due to GET request failure: {}", path);
    return null;
}

public String uploadFilesToRag(Long subjectId, List<MultipartFile> files) {
    String url = apiUrl + "/api/teacher/subjects/" + subjectId + "/upload";
    HttpHeaders headers = new HttpHeaders();
    headers.setContentType(MediaType.MULTIPART_FORM_DATA);

    MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
    try {
        for (MultipartFile file : files) {
            body.add("files[]", new MultipartInputStreamFileResource(file.getInputStream(), file.getOriginalFilename()));
        }
    } catch (java.io.IOException e) {
        logger.error("IOException while reading file input stream", e);
        return null;
    }

    HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

    try {
        ResponseEntity<String> response = restTemplate.postForEntity(url, requestEntity, String.class);
        return response.getBody();
    } catch (Exception e) {
        logger.error("Error uploading files to RAG service", e);
        return null;
    }
}

    public CreateCourseRequest createCourse(CreateCourseRequest request) {
        return postToRagApi("/api/teacher/subjects", request, CreateCourseRequest.class);
    }

    public PdfPathResponse getPdfPaths(Long courseId) {
        return getFromRagApi("/api/teacher/subjects/" + courseId + "/pdf_paths", PdfPathResponse.class);
    }

    // this will return the data that is need for the lecturer to see the chat history of all students in the subject
    public ChatHistoryListResponse getChatHistory(Long subjectId) {
        ChatHistoryListResponse chatHistoryListResponse;

        try {
            chatHistoryListResponse = getFromRagApi("/api/teacher/subjects/" + subjectId + "/chat_history", ChatHistoryListResponse.class);
        } catch (Exception e) {
            logger.error("Failed to retrieve chat history from RAG API for subject ID: {}", subjectId, e);
            return new ChatHistoryListResponse(); // return empty response
        }

        if (chatHistoryListResponse == null || chatHistoryListResponse.getChat_histories() == null) {
            logger.warn("No chat history data found for subject ID: {}", subjectId);
            return new ChatHistoryListResponse(); // return empty response
        }

        List<ChatHistoryResponseRag> chatHistories = chatHistoryListResponse.getChat_histories();

        for (ChatHistoryResponseRag chatHistory : chatHistories) {
            try {
                Student student = studentRepository.findById(chatHistory.getStudent_id()).orElse(null);

                if (student != null) {
                    chatHistory.setEmail(student.getEmail());
                    chatHistory.setName(student.getFirstName() + " " + student.getLastName());
                } else {
                    logger.warn("Student not found for ID: {}", chatHistory.getStudent_id());
                    chatHistory.setEmail("Unknown");
                    chatHistory.setName("Unknown");
                }
            } catch (Exception e) {
                logger.error("Error processing student data for chatHistory ID: {}", chatHistory.getStudent_id(), e);
                chatHistory.setEmail("Error");
                chatHistory.setName("Error");
            }
        }

        chatHistoryListResponse.setChat_histories(chatHistories);
        return chatHistoryListResponse;
    }

    public ProcessingStatusResponse getProcessingStatus(Long subjectId) {
        return getFromRagApi("/api/subjects/" + subjectId + "/status", ProcessingStatusResponse.class);
    }

    public String processSubject (Long subjectId) {
        return getFromRagApi("/api/subjects/" + subjectId + "/process", String.class);
    }

    public ChatRecieveResponse sendMessageToRag(ChatSendRequest chatSendRequest, Long subjectId) {
        return postToRagApi("/api/student/chat/" + subjectId + "/send", chatSendRequest, ChatRecieveResponse.class);
    }
    
    public ChatHistoryListResponse getStudentChatHistory(Long subjectId, Long studentId) {
        try {
            String path = String.format("/api/student/chat/%d/history?user_id=%d&role=student", subjectId, studentId);
            ChatHistoryListResponse chatHistoryListResponse = getFromRagApi(path, ChatHistoryListResponse.class);

            if (chatHistoryListResponse == null || chatHistoryListResponse.getChat_histories() == null) {
                logger.warn("No chat history data found for student ID: {} in subject ID: {}", studentId, subjectId);
                return new ChatHistoryListResponse(); // return empty response
            }

            // Clean any <think> tags from bot responses
            List<ChatHistoryResponseRag> cleanedHistory = chatHistoryListResponse.getChat_histories().stream()
                .map(chat -> {
                    if (chat.getBot_response() != null) {
                        String cleanedResponse = chat.getBot_response().replaceAll("<think>.*?</think>", "").trim();
                        chat.setBot_response(cleanedResponse);
                    }
                    return chat;
                })
                .toList();

            chatHistoryListResponse.setChat_histories(cleanedHistory);
            return chatHistoryListResponse;

        } catch (Exception e) {
            logger.error("Failed to retrieve student chat history from RAG API. Subject ID: {}, Student ID: {}", 
                subjectId, studentId, e);
            return new ChatHistoryListResponse(); // return empty response
        }
    }

    public ResponseEntity<byte[]> getFile(String filePath) {
        logger.info("Fetching file from RAG API: {}", filePath);
        String encodedPath = filePath.replace("\\", "/"); // Ensure forward slashes for URL
        String url = apiUrl + "/api/files/" + encodedPath;

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setAccept(Collections.singletonList(MediaType.APPLICATION_OCTET_STREAM));
            
            HttpEntity<Void> requestEntity = new HttpEntity<>(headers);
            
            ResponseEntity<byte[]> response = restTemplate.exchange(
                url,
                HttpMethod.GET,
                requestEntity,
                byte[].class
            );

            // Forward the content type and other relevant headers from the RAG API response
            HttpHeaders responseHeaders = new HttpHeaders();
            responseHeaders.setContentType(response.getHeaders().getContentType());
            if (response.getHeaders().getContentDisposition() != null) {
                responseHeaders.setContentDisposition(response.getHeaders().getContentDisposition());
            }
            responseHeaders.setContentLength(response.getHeaders().getContentLength());

            return new ResponseEntity<>(
                response.getBody(),
                responseHeaders,
                response.getStatusCode()
            );

        } catch (HttpClientErrorException e) {
            logger.error("Client error when fetching file from RAG API: {}", e.getMessage(), e);
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } catch (RestClientException e) {
            logger.error("REST client error when fetching file from RAG API: {}", e.getMessage(), e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        } catch (Exception e) {
            logger.error("Unexpected error when fetching file from RAG API", e);
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    public boolean deleteCourse(Long courseId, Long userId, String role) {
        String url = apiUrl + "/api/teacher/subjects/" + courseId;
        
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("user_id", userId);
            requestBody.put("role", role);
            
            HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(requestBody, headers);
            
            ResponseEntity<String> response = restTemplate.exchange(
                url,
                HttpMethod.DELETE,
                requestEntity,
                String.class
            );
            
            return response.getStatusCode().is2xxSuccessful();
        } catch (Exception e) {
            logger.error("Error deleting course from RAG service", e);
            return false;
        }
    }

}