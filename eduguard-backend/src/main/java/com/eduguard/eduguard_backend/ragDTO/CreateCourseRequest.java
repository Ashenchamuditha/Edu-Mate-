package com.eduguard.eduguard_backend.ragDTO;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;


@AllArgsConstructor
@NoArgsConstructor
@Builder
@Data
public class CreateCourseRequest {

    String id;
    String name;
    Long user_id;
    String role;

    
}
