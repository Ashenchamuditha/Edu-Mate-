package com.eduguard.eduguard_backend.responses;

import com.eduguard.eduguard_backend.enums.UserRole;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.math.BigInteger;

@Getter
@Setter
@Builder
public class RoleWiseStats {
    private UserRole role;
    private Long count;
}
