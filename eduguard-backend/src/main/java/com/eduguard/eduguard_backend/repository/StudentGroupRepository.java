package com.eduguard.eduguard_backend.repository;

import com.eduguard.eduguard_backend.model.StudentGroup;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Set;

public interface StudentGroupRepository extends JpaRepository<StudentGroup, Long> {
    

}
