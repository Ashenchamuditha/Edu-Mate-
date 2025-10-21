package com.eduguard.eduguard_backend.repository;

import com.eduguard.eduguard_backend.model.CourseModule;
import org.springframework.data.jpa.repository.JpaRepository;
import com.eduguard.eduguard_backend.model.Lecturer;
import com.eduguard.eduguard_backend.model.StudentGroup;
import java.util.List;


public interface CourseModuleRepository extends JpaRepository<CourseModule, Long>{
    List<CourseModule> findByLecturer(Lecturer lecturer);
    List<CourseModule> findByStudentGroup(StudentGroup studentGroup);
}
