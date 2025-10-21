package com.eduguard.eduguard_backend.controller;

import com.eduguard.eduguard_backend.responses.GenericAddOrUpdateResponse;

import com.eduguard.eduguard_backend.service.LecturerService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;



@RestController
@RequestMapping("/api/v1/lecturer")
@RequiredArgsConstructor
public class lecturerController {
    private final LecturerService lecturerService;
    private static final Logger logger = LoggerFactory.getLogger(lecturerController.class);





    @PutMapping("/{lecturerId}/deleteLecturer")
    public ResponseEntity<GenericAddOrUpdateResponse> deleteLecturer(@PathVariable("lecturerId") String lecturerId) {
        GenericAddOrUpdateResponse response = lecturerService.deleteLecturer(lecturerId);
        return ResponseEntity.ok(response);
    }


}
