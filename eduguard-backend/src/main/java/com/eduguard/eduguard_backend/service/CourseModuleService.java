package com.eduguard.eduguard_backend.service;

import com.eduguard.eduguard_backend.requests.CourseModuleRequest;
import com.eduguard.eduguard_backend.responses.CourseModuleResponse;
import com.eduguard.eduguard_backend.responses.GenericAddOrUpdateResponse;
import com.eduguard.eduguard_backend.responses.LecturerResponse;
import com.eduguard.eduguard_backend.model.CourseModule;
import com.eduguard.eduguard_backend.enums.ActiveStatus;
import com.eduguard.eduguard_backend.model.StudentGroup;
import com.eduguard.eduguard_backend.ragDTO.CreateCourseRequest;
import com.eduguard.eduguard_backend.ragDTO.PdfPathResponse;
import com.eduguard.eduguard_backend.model.Lecturer;
import com.eduguard.eduguard_backend.repository.CourseModuleRepository;
import com.eduguard.eduguard_backend.repository.StudentGroupRepository;
import com.eduguard.eduguard_backend.repository.LecturerRepository;
import com.eduguard.eduguard_backend.responses.StudentResponse;

import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import com.eduguard.eduguard_backend.responses.StudentGroupResponse;

import io.micrometer.common.util.StringUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CourseModuleService {

    private final CourseModuleRepository courseModuleRepository;
    private final StudentGroupRepository studentGroupRepository;
    private final LecturerRepository lecturerRepository;
    private final RagService ragService;

    @Transactional
    public GenericAddOrUpdateResponse addCourseModule(CourseModuleRequest courseModuleRequest) {

        StudentGroup studentGroup = null;
        // check if student group id is not null
        if (courseModuleRequest.getStudentGroupId() != null) {
            studentGroup = studentGroupRepository.findById(courseModuleRequest.getStudentGroupId()).orElse(null);
        }
//        if (studentGroup == null) {
//            GenericAddOrUpdateResponse response = new GenericAddOrUpdateResponse();
//            response.setSuccess(false);
//            response.setMessage("Student group not found");
//            return response;
//        }

        Lecturer lecturer = lecturerRepository.findById(courseModuleRequest.getLecturerId()).orElse(null);
        if (lecturer == null) {
            GenericAddOrUpdateResponse response = new GenericAddOrUpdateResponse();
            response.setSuccess(false);
            response.setMessage("Lecturer not found");
            return response;
        }
        CourseModule courseModule = new CourseModule();
        courseModule.setModuleCode(courseModuleRequest.getModuleCode());
        courseModule.setName(courseModuleRequest.getName());
        courseModule.setStudentGroup(studentGroup);
        courseModule.setLecturer(lecturer);
        courseModule.setStatus(ActiveStatus.ACTIVE);
        

        CourseModule savedCourseModule = courseModuleRepository.save(courseModule);
        Long savedCourseModuleId = savedCourseModule.getId();
        
        CreateCourseRequest createCourseRequest = new CreateCourseRequest();
        
        createCourseRequest.setId(String.valueOf(savedCourseModuleId));
        createCourseRequest.setName(courseModuleRequest.getName());
        createCourseRequest.setUser_id(lecturer.getId());
        createCourseRequest.setRole("teacher");
        
        CreateCourseRequest ragResponse = ragService.createCourse(createCourseRequest);
        if (ragResponse == null) {
            GenericAddOrUpdateResponse response = new GenericAddOrUpdateResponse();
            response.setSuccess(false);
            response.setMessage("Failed to create course in RAG API");
            return response;
        }

        GenericAddOrUpdateResponse response = new GenericAddOrUpdateResponse();
        response.setSuccess(true);
        response.setMessage("Course module added successfully");
        return response;
    }

@Transactional(readOnly = true)
public CourseModuleResponse getCourseModule(Long courseId) {
    CourseModule courseModule = courseModuleRepository.findById(courseId)
            .orElseThrow(() -> new RuntimeException("Course module not found"));

    PdfPathResponse pdfPathResponse = ragService.getPdfPaths(courseId);

    CourseModuleResponse response = buildCourseModuleResponse(courseModule);
    if (pdfPathResponse != null) {
        System.out.println("PDF Paths: " + pdfPathResponse.getPdf_paths());
        response.setPdfPaths(pdfPathResponse.getPdf_paths());
    } else {
        response.setPdfPaths(List.of()); // Set an empty list if no paths are found
    }
    return response;
}



private CourseModuleResponse buildCourseModuleResponse(CourseModule courseModule) {
    CourseModuleResponse response = new CourseModuleResponse();
    response.setId(courseModule.getId());
    response.setModuleCode(courseModule.getModuleCode());
    response.setName(courseModule.getName());

    // Set Lecturer
    Lecturer lecturer = courseModule.getLecturer();
    if (lecturer != null) {
        LecturerResponse lecturerResponse = new LecturerResponse();
        lecturerResponse.setId(lecturer.getId());
        lecturerResponse.setFirstName(lecturer.getFirstName());
        lecturerResponse.setLastName(lecturer.getLastName());
        lecturerResponse.setEmail(lecturer.getEmail());
        response.setLecturer(lecturerResponse);
    }

    // Set Student Group
    StudentGroup studentGroup = courseModule.getStudentGroup();
    if (studentGroup != null) {
        StudentGroupResponse studentGroupResponse = new StudentGroupResponse();
        studentGroupResponse.setId(studentGroup.getId());
        studentGroupResponse.setName(studentGroup.getName());

        Set<StudentResponse> studentResponses = studentGroup.getStudents().stream()
                .map(student -> new StudentResponse(
                        student.getId(),
                        student.getFirstName(),
                        student.getLastName(),
                        student.getEmail()))
                .collect(Collectors.toSet());

        studentGroupResponse.setStudents(studentResponses);
        response.setStudentGroup(studentGroupResponse);
    }

    return response;
}

@Transactional(readOnly = true)
public List<CourseModuleResponse> getAllCourseModules() {

    return courseModuleRepository.findAll().stream()
            .map(this::buildCourseModuleResponse)
            .collect(Collectors.toList());
}

@Transactional(readOnly = true)
public List<CourseModuleResponse> getMyCourses(String email) {
   Optional<Lecturer> lecturerOptional = lecturerRepository.findByEmail(email);
    if (lecturerOptional.isPresent()) {
        Lecturer lecturer = lecturerOptional.get();
        return courseModuleRepository.findByLecturer(lecturer).stream()
                .map(this::buildCourseModuleResponse)
                .collect(Collectors.toList());
    } else {
        return List.of(); // Return an empty list if the lecturer is not found
    }

}    @Transactional
    public GenericAddOrUpdateResponse<Void> deleteCourseModule(Long courseId) {
        GenericAddOrUpdateResponse<Void> response = new GenericAddOrUpdateResponse<>();
        
        try {
            CourseModule courseModule = courseModuleRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course module not found"));
            
            // First delete from RAG service
            boolean ragDeleteSuccess = ragService.deleteCourse(courseId, 
                courseModule.getLecturer().getId(), 
                "teacher");
                
            if (!ragDeleteSuccess) {
                response.setSuccess(false);
                response.setMessage("Failed to delete course from RAG service");
            }
            
            // If RAG deletion successful, delete from our database
            courseModuleRepository.delete(courseModule);
            
            response.setSuccess(true);
            response.setMessage("Course module deleted successfully");
            return response;
            
        } catch (Exception e) {
            response.setSuccess(false);
            response.setMessage("Failed to delete course module: " + e.getMessage());
            return response;
        }
    }

}
