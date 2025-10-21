package com.eduguard.eduguard_backend.responses;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.eduguard.eduguard_backend.enums.UserRole;
import com.eduguard.eduguard_backend.model.User;
import com.eduguard.eduguard_backend.requests.RegistrationRequest;

import lombok.*;

@Builder
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RegisterResponse extends ValidatedResponse<RegistrationRequest> {
    @JsonProperty("success")
    @Builder.Default
    private boolean success = false;
    @JsonProperty("errorMessage")
    private String errorMessage;
    @JsonProperty("loggedUser")
    private User loggedUser;
    @JsonProperty("role")
    private UserRole role;
    @JsonProperty("accessToken")
    private String accessToken;
    @JsonProperty("refreshToken")
    private String refreshToken;
}
