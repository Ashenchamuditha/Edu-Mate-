package com.eduguard.eduguard_backend.service;
import com.eduguard.eduguard_backend.repository.*;
import com.eduguard.eduguard_backend.responses.GenericAddOrUpdateResponse;

import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import com.eduguard.eduguard_backend.model.Lecturer;

import com.eduguard.eduguard_backend.repository.LecturerRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Transactional
public class LecturerServiceImpl implements LecturerService {
    private final LecturerRepository lecturerRepository;
    private final TokenRepository tokenRepository;

    @Override
    @Transactional
    public GenericAddOrUpdateResponse deleteLecturer(String lecturerId) {
        GenericAddOrUpdateResponse response = new GenericAddOrUpdateResponse();
        try {
            Lecturer lecturer = lecturerRepository.findById(Long.parseLong(lecturerId))
                    .orElseThrow(() -> new EntityNotFoundException("lecturer not found"));

            // First delete all tokens associated with this user
            tokenRepository.deleteAllByUserId(Long.parseLong(lecturerId));

            // Then delete the lecturer
            lecturerRepository.deleteById(Long.parseLong(lecturerId));

            response.setSuccess(true);
            response.setMessage("Successfully deleted the lecturer");
        } catch (Exception e) {
            response.setSuccess(false);
            response.setMessage("Failed to delete the lecturer: " + e.getMessage());
        }
        return response;
    }
}
