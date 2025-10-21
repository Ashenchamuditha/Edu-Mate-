package com.eduguard.eduguard_backend.requests;

import com.eduguard.eduguard_backend.enums.UserRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@AllArgsConstructor
@NoArgsConstructor
@Builder
@Data
public class AddlecturerRequest {
    private String email;
    private String password;
    private String username;
    private String contactNo;
    private UserRole role;


    private String firstName;
    private String lastName;
    private String bio;

}
