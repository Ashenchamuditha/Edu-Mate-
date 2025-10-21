package com.eduguard.eduguard_backend.repository;

import com.eduguard.eduguard_backend.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;


import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface StudentRepository extends JpaRepository<Student, Long> {
    Optional<Student> findByEmail(String currentUserEmail);
    Set<Student> findAllByEmailIn(List<String> emails);



    boolean existsByEmail(String currentUserEmail);

}

