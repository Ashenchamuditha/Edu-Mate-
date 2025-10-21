package com.eduguard.eduguard_backend.service;

import com.eduguard.eduguard_backend.model.*;
import com.eduguard.eduguard_backend.requests.InvitelecturerRequest;
import com.eduguard.eduguard_backend.responses.GenericAddOrUpdateResponse;
import com.eduguard.eduguard_backend.responses.GenericDeleteResponse;

import org.springframework.http.ResponseEntity;

import java.util.Set;

public interface LmsService {

 

    GenericAddOrUpdateResponse addCandidateToGroup(long groupId, String name, String email);
    GenericDeleteResponse deleteGroup(long groupId);

    //Optional<CandidateGroup> getCandidateGroupsByOrganization(long organizationId);

    ResponseEntity<GenericAddOrUpdateResponse> invitelecturer(InvitelecturerRequest request);
    String confirmToken(String token);

    GenericDeleteResponse deleteCandidate(long groupId, long candidateId);

    GenericAddOrUpdateResponse updateCandidateGroup(long groupId, String groupName);

    Set<Lecturer> getlecturers();

    Set<LecturerInvitation> getlecturerInvitations();


}
