package com.eduguard.eduguard_backend.repository;

import com.eduguard.eduguard_backend.model.Admin;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AdminRepository extends JpaRepository<Admin, Integer>{
    Optional<Admin> findByEmail(String email);
}