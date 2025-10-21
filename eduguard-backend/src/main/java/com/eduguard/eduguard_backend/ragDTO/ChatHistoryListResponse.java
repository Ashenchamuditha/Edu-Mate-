package com.eduguard.eduguard_backend.ragDTO;

import lombok.Data;
import java.util.List;

@Data
public class ChatHistoryListResponse {
    private List<ChatHistoryResponseRag> chat_histories;
}
