package com.eduguard.eduguard_backend.repository;

import com.eduguard.eduguard_backend.model.LecturerInvitation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LecturerInvitationRepository extends JpaRepository<LecturerInvitation, Long> {
    Optional<LecturerInvitation> findByToken(String token);
}
