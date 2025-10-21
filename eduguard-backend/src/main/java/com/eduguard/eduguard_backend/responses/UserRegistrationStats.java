package com.eduguard.eduguard_backend.responses;


import com.eduguard.eduguard_backend.enums.UserRole;
import lombok.*;

import java.sql.Date;


@AllArgsConstructor
@Getter
@Setter
@Builder
public class UserRegistrationStats {
    private Date date;
    private UserRole category; // Ensure this is the correct enum
    private Long value;
}
