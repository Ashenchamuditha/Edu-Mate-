package com.eduguard.eduguard_backend.responses;

import com.eduguard.eduguard_backend.enums.UserRole;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class StudentProfile {
    private String email;
    private String username;
    private String contactNo;
    private UserRole role;
    private String firstName;
    private String lastName;
    private String bio;
}
