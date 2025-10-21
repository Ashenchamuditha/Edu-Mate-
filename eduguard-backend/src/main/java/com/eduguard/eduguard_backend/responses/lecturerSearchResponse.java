package com.eduguard.eduguard_backend.responses;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class lecturerSearchResponse {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;
}
