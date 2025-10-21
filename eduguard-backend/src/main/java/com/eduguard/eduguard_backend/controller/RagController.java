package com.eduguard.eduguard_backend.controller;

import com.eduguard.eduguard_backend.service.RagService;
import com.eduguard.eduguard_backend.ragDTO.ChatHistoryListResponse;
import com.eduguard.eduguard_backend.ragDTO.ChatRecieveResponse;
import com.eduguard.eduguard_backend.ragDTO.ChatSendRequest;
import com.eduguard.eduguard_backend.ragDTO.ProcessingStatusResponse;

import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import jakarta.servlet.http.HttpServletRequest;

import java.util.List;

@RestController
@RequestMapping("/api/v1/rag")
@RequiredArgsConstructor
public class RagController {
    private static final Logger logger = LoggerFactory.getLogger(LmsController.class);
    private final RagService ragService;

    @GetMapping("/chat-history/subject/{subjectId}")
    public ResponseEntity<ChatHistoryListResponse> getChatHistoryBySubjectId(@PathVariable Long subjectId) {
        logger.info("Fetching chat history for subject ID: {}", subjectId);
        ChatHistoryListResponse chatHistory = ragService.getChatHistory(subjectId);
        return ResponseEntity.ok(chatHistory);
    }

    @PostMapping("/upload")
    public ResponseEntity<?> uploadFiles(
            @RequestParam Long subjectId,
            @RequestParam List<MultipartFile> files) {
        String result = ragService.uploadFilesToRag(subjectId, files);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/subject/{subjectId}/processing-status")
    public ResponseEntity<ProcessingStatusResponse> getProcessingStatus(@PathVariable Long subjectId) {
        logger.info("Fetching processing status for subject ID: {}", subjectId);
        return ResponseEntity.ok(ragService.getProcessingStatus(subjectId));
    }

    @GetMapping("/subject/{subjectId}/process")
    public ResponseEntity<String> processSubject(@PathVariable Long subjectId) {
        logger.info("Processing subject ID: {}", subjectId);
        String result = ragService.processSubject(subjectId);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/chat/{subjectId}/send")
    public ResponseEntity<ChatRecieveResponse> sendChatMessage(
            @PathVariable Long subjectId,
            @RequestBody ChatSendRequest chatSendRequest) {
        logger.info("Sending chat message for subject ID: {}", subjectId);
        return ResponseEntity.ok(ragService.sendMessageToRag(chatSendRequest, subjectId));
    }

    @GetMapping("/student/{studentId}/chat/{subjectId}/history")
    public ResponseEntity<ChatHistoryListResponse> getStudentChatHistory(
        @PathVariable Long studentId,
        @PathVariable Long subjectId,
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        
        ChatHistoryListResponse response = ragService.getStudentChatHistory(subjectId, studentId);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/files/**")
    public ResponseEntity<byte[]> serveFile(HttpServletRequest request) {
        // Get the file path from the request URL by removing the prefix
        String requestURL = request.getRequestURL().toString();
        String filePath = requestURL.substring(requestURL.indexOf("/files/") + 7);
        
        logger.info("Serving file: {}", filePath);
        return ragService.getFile(filePath);
    }
}
