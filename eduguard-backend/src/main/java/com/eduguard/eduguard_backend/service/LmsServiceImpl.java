package com.eduguard.eduguard_backend.service;

import com.eduguard.eduguard_backend.model.*;
import com.eduguard.eduguard_backend.repository.*;
import com.eduguard.eduguard_backend.requests.CourseModuleRequest;
import com.eduguard.eduguard_backend.requests.InvitelecturerRequest;
import com.eduguard.eduguard_backend.responses.CourseModuleResponse;
import com.eduguard.eduguard_backend.responses.GenericAddOrUpdateResponse;
import com.eduguard.eduguard_backend.responses.GenericDeleteResponse;
import com.eduguard.eduguard_backend.responses.lecturerSearchResponse;

//import com.eduguard.eduguard_backend.utils.FileUploadUtil;

import jakarta.transaction.Transactional;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class LmsServiceImpl implements LmsService{

    private final UserRepository userRepository;
    private final LecturerRepository lecturerRepository;

    private final CourseModuleRepository courseModuleRepository;
    private final StudentRepository studentRepository;
    private final StudentGroupRepository studentGroupRepository;
    private final PasswordEncoder passwordEncoder;
    private final LecturerInvitationRepository lecturerInvitationRepository;
    private final EmailSender emailSender;


    @Transactional
    public GenericAddOrUpdateResponse<CourseModule> addCourseModuleToOrganization(CourseModuleRequest courseModuleRequest) {
      
        CourseModule courseModule = CourseModule.builder()
                .moduleCode(courseModuleRequest.getModuleCode())
                .name(courseModuleRequest.getName())
                .build();

        courseModuleRepository.save(courseModule);

        GenericAddOrUpdateResponse<CourseModule> response = new GenericAddOrUpdateResponse<>();
        response.setSuccess(true);
        response.setMessage("Course module added successfully");
        response.setId(courseModule.getId());

        return response;
    }


    @Override
    @Transactional
    public GenericAddOrUpdateResponse addCandidateToGroup(long groupId, String name, String email) {
        GenericAddOrUpdateResponse response = new GenericAddOrUpdateResponse<>();
        StudentGroup studentGroup = studentGroupRepository.findById(groupId).orElseThrow(() -> new IllegalArgumentException("Group not found"));
        Student student = studentRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("Candidate not found"));
        studentGroup.getStudents().add(student);
        studentGroupRepository.save(studentGroup);
        response.setSuccess(true);
        response.setMessage("Candidate added successfully");
        response.setId(student.getId());
        return response;
    }

    @Override
    @Transactional
    public GenericDeleteResponse deleteGroup(long groupId) {
        StudentGroup studentGroup = studentGroupRepository.findById(groupId).orElseThrow(() -> new IllegalArgumentException("Group not found"));
        studentGroupRepository.delete(studentGroup);
        GenericDeleteResponse response = new GenericDeleteResponse();
        response.setSuccess(true);
        response.setMessage("Candidate group deleted successfully");
        return response;
    }

    @Override
    @Transactional
    public GenericDeleteResponse deleteCandidate(long groupId, long candidateId) {
        StudentGroup studentGroup = studentGroupRepository.findById(groupId).orElseThrow(() -> new IllegalArgumentException("Group not found"));
        studentGroup.getStudents().removeIf(candidate -> candidate.getId() == candidateId);
        studentGroupRepository.save(studentGroup);
        GenericDeleteResponse response = new GenericDeleteResponse();
        response.setSuccess(true);
        response.setMessage("Candidate group deleted successfully");
        return response;
    }

    @Override
    @Transactional
    public GenericAddOrUpdateResponse updateCandidateGroup(long groupId, String groupName) {
        StudentGroup studentGroup = studentGroupRepository.findById(groupId).orElseThrow(() -> new IllegalArgumentException("Group not found"));
        studentGroup.setName(groupName);
        studentGroupRepository.save(studentGroup);
        GenericAddOrUpdateResponse response = new GenericAddOrUpdateResponse();
        response.setSuccess(true);
        response.setMessage("Candidate group updated successfully");
        return response;
    }

    @Override
    @Transactional
    public Set<Lecturer> getlecturers() {
        Set<Lecturer> lecturers = lecturerRepository.findAll().stream().collect(Collectors.toSet());
        return lecturers;
    }

    @Override
    @Transactional
    public Set<LecturerInvitation> getlecturerInvitations() {
        Set<LecturerInvitation> invitations = lecturerInvitationRepository.findAll().stream().collect(Collectors.toSet());
        return invitations;
    }

    @Override
    @Transactional
    public ResponseEntity<GenericAddOrUpdateResponse> invitelecturer(InvitelecturerRequest request) {
        try {

            String token = UUID.randomUUID().toString();
            String invitationLink = "http://127.0.0.1:4500/auth/signup/lecturer?invitation=" + token;
            log.info("Invitation link: " + invitationLink);

            LecturerInvitation invitation = new LecturerInvitation();
            invitation.setEmail(request.getEmail());
            invitation.setInvitationLink(invitationLink);
            invitation.setToken(token);
            invitation.setAccepted(false);

            lecturerInvitationRepository.save(invitation);

            emailSender.send(
                    request.getEmail(),
                    buildEmail(invitationLink)
            );

            GenericAddOrUpdateResponse response = new GenericAddOrUpdateResponse();
            response.setSuccess(true);
            response.setMessage("Invitation sent successfully");
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            GenericAddOrUpdateResponse response = new GenericAddOrUpdateResponse();
            response.setSuccess(false);
            response.setMessage(e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        } catch (Exception e) {
            GenericAddOrUpdateResponse response = new GenericAddOrUpdateResponse();
            response.setSuccess(false);
            response.setMessage("An error occurred while sending the invitation");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    private String buildEmail(String invitationLink) {
        return "You have been invited to join the organization. Click the link to register: " +
                invitationLink;
    }

    @Transactional
    public String confirmToken(String Token){
        LecturerInvitation invitation = lecturerInvitationRepository.findByToken(Token).orElseThrow(() -> new IllegalArgumentException("Invitation not found"));
        invitation.setAccepted(true);
        lecturerInvitationRepository.save(invitation);
        return "Invitation accepted";
    }







}
