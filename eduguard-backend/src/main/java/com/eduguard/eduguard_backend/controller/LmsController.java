package com.eduguard.eduguard_backend.controller;


import com.eduguard.eduguard_backend.model.Lecturer;
import com.eduguard.eduguard_backend.model.LecturerInvitation;
import com.eduguard.eduguard_backend.requests.InvitelecturerRequest;
import com.eduguard.eduguard_backend.responses.GenericAddOrUpdateResponse;
import com.eduguard.eduguard_backend.responses.GenericDeleteResponse;
import com.eduguard.eduguard_backend.responses.LecturerResponse;
import com.eduguard.eduguard_backend.service.LmsService;



import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;






import java.util.Set;
import java.util.stream.Collectors;


@RestController
@RequestMapping("/api/v1/lms")
@RequiredArgsConstructor
public class LmsController {
    private static final Logger logger = LoggerFactory.getLogger(LmsController.class);
    private final LmsService lmsService;






    @PostMapping("/{groupId}/add-student")
    public ResponseEntity<GenericAddOrUpdateResponse> addStudentToGroup(@PathVariable long groupId, @RequestParam String name, @RequestParam String email){
        GenericAddOrUpdateResponse response = lmsService.addCandidateToGroup(groupId, name, email);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{groupId}/delete-group")
    public ResponseEntity<GenericDeleteResponse> deleteGroup(@PathVariable long groupId){
        GenericDeleteResponse response = lmsService.deleteGroup(groupId);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{groupId}/delete-student")
    public ResponseEntity<GenericDeleteResponse> deleteStudent(@PathVariable long groupId, @RequestParam long candidateId){
        GenericDeleteResponse response = lmsService.deleteCandidate(groupId, candidateId);
        logger.info("deleted");
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{groupId}/update-studentgroup")
    public ResponseEntity<GenericAddOrUpdateResponse> updateStudentGroup(@PathVariable long groupId, @RequestParam String groupName){
        GenericAddOrUpdateResponse response = lmsService.updateCandidateGroup(groupId, groupName);
        return ResponseEntity.ok(response);
    }



    @PostMapping("/invite-lecturer")
    public ResponseEntity<GenericAddOrUpdateResponse> invitelecturer( @RequestBody InvitelecturerRequest request) {
        return lmsService.invitelecturer(request);
    }

    @PostMapping("/confirm")
    public String verifyEmail(@RequestParam("invitation") String token) {
        logger.info(token);
        return lmsService.confirmToken(token);
    }

    //get exam setters by organization
    @GetMapping("/lecturers")
    public ResponseEntity<Set<LecturerResponse>> getlecturers(){
        Set<Lecturer> lecturers = lmsService.getlecturers();
        Set<LecturerResponse> lecturerResponses = lecturers.stream()
                .map(lecturer -> LecturerResponse.builder()
                        .id(lecturer.getId())
                        .email(lecturer.getEmail())
                        .firstName(lecturer.getFirstName())
                        .lastName(lecturer.getLastName())
                        .build())
                .collect(Collectors.toSet());
        return ResponseEntity.ok(lecturerResponses);
    }


    //get exam setter invited invitations
    @GetMapping("/invitations")
    public ResponseEntity<Set<LecturerInvitation>> getlecturerInvitations(){
        Set<LecturerInvitation> invitations = lmsService.getlecturerInvitations();
        return ResponseEntity.ok(invitations);
    }

}
