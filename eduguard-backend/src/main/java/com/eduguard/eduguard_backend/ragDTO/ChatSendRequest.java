package com.eduguard.eduguard_backend.ragDTO;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;


@AllArgsConstructor
@NoArgsConstructor
@Builder
@Data

public class ChatSendRequest {
    String message;
    Long user_id;
    
}
