package com.eduguard.eduguard_backend.responses;


import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CourseModuleResponse {
    private Long id;
    private String moduleCode;
    private String name;
    private StudentGroupResponse studentGroup;
    private LecturerResponse lecturer;
    private List <String> pdfPaths;
}
