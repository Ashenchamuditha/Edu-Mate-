package com.eduguard.eduguard_backend.responses;

import com.eduguard.eduguard_backend.model.Student;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.Set;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class StudentGroupResponse {
    private long id;
    private String name;
    private Set<StudentResponse> students;
}
