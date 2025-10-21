package com.eduguard.eduguard_backend.responses;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;
import org.springframework.stereotype.Component;

@Component
@NoArgsConstructor
@AllArgsConstructor
@Data
public class GenericResponse {
    private String success;
    private String message;
}
