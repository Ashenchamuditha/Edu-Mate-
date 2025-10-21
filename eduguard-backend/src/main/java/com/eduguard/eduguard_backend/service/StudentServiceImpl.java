package com.eduguard.eduguard_backend.service;


import com.eduguard.eduguard_backend.model.*;
import com.eduguard.eduguard_backend.repository.*;
import com.eduguard.eduguard_backend.requests.StudentGroupRequest;
import com.eduguard.eduguard_backend.responses.*;
import com.eduguard.eduguard_backend.utils.VarList;

import com.eduguard.eduguard_backend.requests.StudentGroupUpdateRequest;
import com.eduguard.eduguard_backend.requests.StudentGroupNameUpdateRequest;

import jakarta.transaction.Transactional;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;


import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class StudentServiceImpl {

    @Autowired
    private final StudentRepository studentRepository;

    @Autowired
    private final ModelMapper modelMapper;






    @Autowired
    private final StudentGroupRepository studentGroupRepository;


    @Autowired
    private final CourseModuleRepository courseModuleRepository;
    
    @Autowired
    private final CourseModuleService courseModuleService;

    public StudentProfile getStudentProfile() {
        // Get the username (email) from SecurityContextHolder
        String currentUserEmail = SecurityContextHolder.getContext().getAuthentication().getName();

        if (currentUserEmail == null) {
            throw new IllegalStateException("No authenticated user found");
        }

        Student student = studentRepository.findByEmail(currentUserEmail)
                .orElseThrow(() -> new IllegalArgumentException("Student not found for email: " + currentUserEmail));

        // Map and return CandidateProfile
        return modelMapper.map(student, StudentProfile.class);
    }


    public String updateStudentProfile(Student student){
        if(studentRepository.existsByEmail(student.getEmail())){
            studentRepository.save(student);
            return VarList.RSP_SUCCESS;
        }else{
            return VarList.RSP_NO_DATA_FOUND;
        }
    }

    public List<StudentResponse> getAllStudentForSearch() {
        List<Student> students = studentRepository.findAll();

        if (students.isEmpty()) {
            return null;
        }

        return students.stream()
                .map(candidate -> new StudentResponse(
                        candidate.getId(),
                        candidate.getFirstName(),
                        candidate.getLastName(),
                        candidate.getEmail()
                        ))
                .collect(Collectors.toList());
    }

    public String deleteStudentProfile(long id){
        if(studentRepository.existsById(id)){
            studentRepository.deleteById(id);
            return VarList.RSP_SUCCESS;
        }else{
            return VarList.RSP_NO_DATA_FOUND;
        }
    }




    @Transactional
    public GenericAddOrUpdateResponse<StudentGroupRequest> createStudentGroup(StudentGroupRequest studentGroupRequest){

        GenericAddOrUpdateResponse<StudentGroupRequest> response = new GenericAddOrUpdateResponse<>();

        Set<Student> students = new HashSet<>();
        students = studentRepository.findAllByEmailIn(studentGroupRequest.getEmails());

        StudentGroup studentGroup = StudentGroup.builder()
                .name(studentGroupRequest.getName())
                .students(students)
                .build();
        studentGroupRepository.save(studentGroup);

        response.setSuccess(true);
        response.setMessage("Student group created successfully");
        response.setId(studentGroup.getId());
        return response;
    }

    @Transactional
    public Set<StudentGroupResponse> getStudentGroups() {
        List<StudentGroup> studentGroups = new ArrayList<>();

        studentGroups = studentGroupRepository.findAll();

        return studentGroups.stream().map(candidateGroup -> modelMapper.map(candidateGroup, StudentGroupResponse.class)).collect(Collectors.toSet());
    }

    public Set<StudentResponse> getStudentsByGroupId(Long groupId) {
        Set<StudentResponse> studentResponses = new HashSet<>();
        Optional<StudentGroup> studentGroupOptional = studentGroupRepository.findById(groupId);
        if (studentGroupOptional.isPresent()) {
            StudentGroup studentGroup = studentGroupOptional.get();
            Set<Student> students = studentGroup.getStudents();
            for (Student student : students) {
                StudentResponse studentResponse = modelMapper.map(student, StudentResponse.class);
                studentResponses.add(studentResponse);
            }
        }
        return studentResponses;
    }

    @Transactional
    public GenericAddOrUpdateResponse<StudentGroupUpdateRequest> addStudentsToGroup(StudentGroupUpdateRequest studentGroupUpdateRequest) {
        GenericAddOrUpdateResponse<StudentGroupUpdateRequest> response = new GenericAddOrUpdateResponse<>();

        Optional<StudentGroup> studentGroupOptional = studentGroupRepository.findById(studentGroupUpdateRequest.getId());
        if (studentGroupOptional.isPresent()) {
            StudentGroup studentGroup = studentGroupOptional.get();
            Set<Student> students = new HashSet<>();
            students = studentRepository.findAllByEmailIn(studentGroupUpdateRequest.getEmails());
            Set<Student> existingStudents = studentGroup.getStudents();
            Set<Student> newStudents = students.stream()
                    .filter(student -> !existingStudents.contains(student))
                    .collect(Collectors.toSet());
            existingStudents.addAll(newStudents);
            studentGroup.setStudents(existingStudents);
            studentGroup.setName(studentGroupUpdateRequest.getName());
            studentGroupRepository.save(studentGroup);

            response.setSuccess(true);
            response.setMessage("Student group updated successfully");
            response.setId(studentGroup.getId());
        } else {
            response.setSuccess(false);
            response.setMessage("Student group not found");
        }
        return response;
    }

    @Transactional
    public GenericAddOrUpdateResponse<StudentGroupUpdateRequest> removeStudentsFromGroup(StudentGroupUpdateRequest studentGroupUpdateRequest) {
        GenericAddOrUpdateResponse<StudentGroupUpdateRequest> response = new GenericAddOrUpdateResponse<>();

        Optional<StudentGroup> studentGroupOptional = studentGroupRepository.findById(studentGroupUpdateRequest.getId());
        if (studentGroupOptional.isPresent()) {
            StudentGroup studentGroup = studentGroupOptional.get();
            Set<Student> students = new HashSet<>();
            students = studentRepository.findAllByEmailIn(studentGroupUpdateRequest.getEmails());
            Set<Student> existingStudents = studentGroup.getStudents();
            existingStudents.removeAll(students);
            studentGroup.setStudents(existingStudents);
            studentGroupRepository.save(studentGroup);

            response.setSuccess(true);
            response.setMessage("Student group updated successfully");
            response.setId(studentGroup.getId());
        } else {
            response.setSuccess(false);
            response.setMessage("Student group not found");
        }
        return response;
    }


    @Transactional
    public GenericAddOrUpdateResponse<StudentGroupUpdateRequest> deleteStudentGroup(Long groupId) {
        GenericAddOrUpdateResponse<StudentGroupUpdateRequest> response = new GenericAddOrUpdateResponse<>();

        Optional<StudentGroup> studentGroupOptional = studentGroupRepository.findById(groupId);
        if (studentGroupOptional.isPresent()) {
            StudentGroup studentGroup = studentGroupOptional.get();
            
            // Check if there are any courses associated with this group
            List<CourseModule> associatedCourses = courseModuleRepository.findByStudentGroup(studentGroup);
            if (!associatedCourses.isEmpty()) {
                response.setSuccess(false);
                response.setMessage("Cannot delete student group as it has associated courses");
                return response;
            }

            // If no associated courses, proceed with deletion
            studentGroupRepository.delete(studentGroup);
            response.setSuccess(true);
            response.setMessage("Student group deleted successfully");
            response.setId(groupId);
        } else {
            response.setSuccess(false);
            response.setMessage("Student group not found");
        }
        return response;
    }

    public Set<CourseModuleResponse> getStudentCourses(Long studentId) {
        // Find the student by ID
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found with ID: " + studentId));
                
        // Find all student groups containing this student
        List<StudentGroup> studentGroups = studentGroupRepository.findAll().stream()
                .filter(group -> group.getStudents().stream()
                        .anyMatch(s -> s.getId().equals(studentId)))
                .collect(Collectors.toList());
                
        if (studentGroups.isEmpty()) {
            return null;
        }
          // Get all course modules for this student's groups
        Set<CourseModuleResponse> courseResponses = studentGroups.stream()
                .map(group -> courseModuleRepository.findByStudentGroup(group))
                .flatMap(List::stream)
                .map(courseModule -> courseModuleService.getCourseModule(courseModule.getId()))
                .collect(Collectors.toSet());
                
        if (courseResponses.isEmpty()) {
            return null;
        }
        
        return courseResponses;
    }

    @Transactional
    public GenericAddOrUpdateResponse<StudentGroupNameUpdateRequest> updateStudentGroupName(StudentGroupNameUpdateRequest request) {
        GenericAddOrUpdateResponse<StudentGroupNameUpdateRequest> response = new GenericAddOrUpdateResponse<>();

        Optional<StudentGroup> studentGroupOptional = studentGroupRepository.findById(request.getId());
        if (studentGroupOptional.isPresent()) {
            StudentGroup studentGroup = studentGroupOptional.get();
            studentGroup.setName(request.getGroupName());
            studentGroupRepository.save(studentGroup);

            response.setSuccess(true);
            response.setMessage("Student group name updated successfully");
            response.setId(studentGroup.getId());
        } else {
            response.setSuccess(false);
            response.setMessage("Student group not found");
        }
        return response;
    }
}