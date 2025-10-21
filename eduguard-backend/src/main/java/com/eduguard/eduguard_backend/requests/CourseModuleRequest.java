package com.eduguard.eduguard_backend.requests;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@AllArgsConstructor
@NoArgsConstructor
@Builder
@Data
public class CourseModuleRequest {
    private String moduleCode;
    private String name;
    private Long studentGroupId;
    private Long lecturerId;
}
