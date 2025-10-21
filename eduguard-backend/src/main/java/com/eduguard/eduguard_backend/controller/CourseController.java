package com.eduguard.eduguard_backend.controller;
import com.eduguard.eduguard_backend.requests.CourseModuleRequest;
import com.eduguard.eduguard_backend.responses.CourseModuleResponse;
import com.eduguard.eduguard_backend.responses.GenericAddOrUpdateResponse;
import com.eduguard.eduguard_backend.service.CourseModuleService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import com.eduguard.eduguard_backend.model.Lecturer;
import com.eduguard.eduguard_backend.repository.LecturerRepository;
import java.util.Optional;
import org.springframework.http.HttpStatus;


@RestController
@RequestMapping("/api/v1/course")
@RequiredArgsConstructor
public class CourseController {
    private static final Logger logger = LoggerFactory.getLogger(LmsController.class);
    private final CourseModuleService courseModuleService;
    private final LecturerRepository lecturerRepository;


    @PostMapping("/create-course")
    public ResponseEntity<GenericAddOrUpdateResponse> createCourse(@RequestBody CourseModuleRequest courseModuleRequest) {
        GenericAddOrUpdateResponse response =  courseModuleService.addCourseModule(courseModuleRequest);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/create-my-course")
    public ResponseEntity<GenericAddOrUpdateResponse> createMyCourse(@RequestBody CourseModuleRequest courseModuleRequest) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
         Optional<Lecturer> lecturerOptional = lecturerRepository.findByEmail(email);
        if (lecturerOptional.isPresent()) {
            Lecturer lecturer = lecturerOptional.get();
            courseModuleRequest.setLecturerId(lecturer.getId());
            GenericAddOrUpdateResponse response =  courseModuleService.addCourseModule(courseModuleRequest);
            return ResponseEntity.ok(response);
        } else {
            GenericAddOrUpdateResponse response = new GenericAddOrUpdateResponse();
            response.setSuccess(false);
            response.setMessage("Lecturer not found");
            return ResponseEntity.ok(response);
        }

    }
    @GetMapping("/get-course/{courseId}")
    public ResponseEntity<CourseModuleResponse> getCourse(@PathVariable String courseId) {
        CourseModuleResponse response =  courseModuleService.getCourseModule(Long.valueOf(courseId));
        return ResponseEntity.ok(response);
    }

    @GetMapping("/get-all-courses")
    public ResponseEntity<List<CourseModuleResponse>> getAllCourses() {
        List<CourseModuleResponse> response =  courseModuleService.getAllCourseModules();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/get-my-courses")
    public ResponseEntity<List<CourseModuleResponse>> getMyCourses() {
     
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        List<CourseModuleResponse> response =  courseModuleService.getMyCourses(email);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{courseId}")
    public ResponseEntity<GenericAddOrUpdateResponse<Void>> deleteCourse(@PathVariable Long courseId) {
        GenericAddOrUpdateResponse<Void> response = courseModuleService.deleteCourseModule(courseId);
        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

}
