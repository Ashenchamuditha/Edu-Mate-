package com.eduguard.eduguard_backend.controller;

import com.eduguard.eduguard_backend.model.Student;
import com.eduguard.eduguard_backend.requests.StudentGroupRequest;
import com.eduguard.eduguard_backend.requests.StudentGroupUpdateRequest;
import com.eduguard.eduguard_backend.requests.StudentGroupNameUpdateRequest;
import com.eduguard.eduguard_backend.responses.*;
import com.eduguard.eduguard_backend.service.StudentServiceImpl;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Set;


@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/v1/student")
@RequiredArgsConstructor
public class StudentController {
    private final StudentServiceImpl studentService;

    @GetMapping("/search")
    public List<StudentResponse> getAllStudentsForSearch() {
        return studentService.getAllStudentForSearch();
    }


    @GetMapping("/profile")
    public ResponseEntity<StudentProfile> getCandidateProfile() {
        StudentProfile studentProfile = studentService.getStudentProfile();
        return ResponseEntity.ok(studentProfile);
    }

    @PutMapping("/profile/update")
    public ResponseEntity updateStudentProfile(@RequestBody Student student) {
        try {
            String response = studentService.updateStudentProfile(student);
            if (response.equals("01")) {
                return new ResponseEntity<>("Success", HttpStatus.OK);
            } else if (response.equals("02")) {
                return new ResponseEntity<>("Does not Exist", HttpStatus.NOT_FOUND);
            } else {
                return new ResponseEntity<>("Something Went Wrong", HttpStatus.BAD_REQUEST);
            }
        } catch (Exception e) {
            return new ResponseEntity<>("Something Went Wrong" + e, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @DeleteMapping("/profile/delete/{id}")
    public ResponseEntity deleteStudentProfile(long id){
        try{
            String response = studentService.deleteStudentProfile(id);
            if (response.equals("01")) {
                return new ResponseEntity<>("Success", HttpStatus.OK);
            } else if (response.equals("02")) {
                return new ResponseEntity<>("Does not Exist", HttpStatus.NOT_FOUND);
            } else {
                return new ResponseEntity<>("Something Went Wrong", HttpStatus.BAD_REQUEST);
            }
        } catch (Exception e) {
            return new ResponseEntity<>("Something Went Wrong" + e, HttpStatus.INTERNAL_SERVER_ERROR);
        }

    }

    @PostMapping("/student-group")
    public  ResponseEntity<GenericAddOrUpdateResponse<StudentGroupRequest>> createStudentsGroup(
            @RequestBody StudentGroupRequest studentGroupRequest)
    {
        GenericAddOrUpdateResponse<StudentGroupRequest> response = studentService.createStudentGroup(studentGroupRequest);

        return ResponseEntity.ok(response);

    }

    @GetMapping("/student-group")
    public ResponseEntity<Set<StudentGroupResponse>> getCandidateGroups(){
        Set<StudentGroupResponse> StudentGroups = studentService.getStudentGroups();
        return ResponseEntity.ok(StudentGroups);
    }

    @GetMapping("/student-group/{id}")
    public ResponseEntity<Set<StudentResponse>> getStudentsByGroupId(@PathVariable Long id){
        Set<StudentResponse> students = studentService.getStudentsByGroupId(id);
        return ResponseEntity.ok(students);
    }

    @PutMapping("/student-group/add-students") 
    public ResponseEntity<GenericAddOrUpdateResponse<StudentGroupUpdateRequest>> addStudentsToGroup(
            @RequestBody StudentGroupUpdateRequest studentGroupUpdateRequest) {
        GenericAddOrUpdateResponse<StudentGroupUpdateRequest> response = studentService.addStudentsToGroup(studentGroupUpdateRequest);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/student-group/remove-students")
    public ResponseEntity<GenericAddOrUpdateResponse<StudentGroupUpdateRequest>> removeStudentsFromGroup(
            @RequestBody StudentGroupUpdateRequest studentGroupUpdateRequest) {
        GenericAddOrUpdateResponse<StudentGroupUpdateRequest> response = studentService.removeStudentsFromGroup(studentGroupUpdateRequest);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/student-group/{groupId}")
    public ResponseEntity<GenericAddOrUpdateResponse<StudentGroupUpdateRequest>> deleteStudentGroup(
            @PathVariable Long groupId) {
        GenericAddOrUpdateResponse<StudentGroupUpdateRequest> response = studentService.deleteStudentGroup(groupId);
        return ResponseEntity.ok(response);
    }

    @GetMapping("courses/{student_id}")
    public ResponseEntity<Set<CourseModuleResponse>> GetStudentCourses(@PathVariable Long student_id){
        Set<CourseModuleResponse> response = studentService.getStudentCourses(student_id);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/student-group/update-name")
    public ResponseEntity<GenericAddOrUpdateResponse<StudentGroupNameUpdateRequest>> updateStudentGroupName(
            @RequestBody StudentGroupNameUpdateRequest request) {
        GenericAddOrUpdateResponse<StudentGroupNameUpdateRequest> response = studentService.updateStudentGroupName(request);
        return ResponseEntity.ok(response);
    }
}
