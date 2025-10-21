package com.eduguard.eduguard_backend.requests;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class StudentGroupNameUpdateRequest {
    private Long id;
    private String groupName;
}
