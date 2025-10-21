package com.eduguard.eduguard_backend.ragDTO;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;


@AllArgsConstructor
@NoArgsConstructor
@Builder
@Data
public class CourseResponseRag {

    int document_count;
    int id;
    String name;
    String status;

    
}
