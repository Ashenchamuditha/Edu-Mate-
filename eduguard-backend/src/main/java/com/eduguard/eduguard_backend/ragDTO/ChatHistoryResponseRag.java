package com.eduguard.eduguard_backend.ragDTO;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;


@AllArgsConstructor
@NoArgsConstructor
@Builder
@Data
public class ChatHistoryResponseRag {

    String bot_response;
    int id;
    Long student_id;
    String email;
    String name;
    String timestamp;
    String user_message;

    
}
