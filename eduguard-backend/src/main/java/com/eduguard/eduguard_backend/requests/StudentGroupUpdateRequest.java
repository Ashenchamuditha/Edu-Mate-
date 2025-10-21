package com.eduguard.eduguard_backend.requests;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class StudentGroupUpdateRequest {
    private Long id;
    private String name;
    private List<String> emails;

}
