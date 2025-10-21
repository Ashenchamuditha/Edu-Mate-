package com.eduguard.eduguard_backend.ragDTO;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;


@AllArgsConstructor
@NoArgsConstructor
@Builder
@Data
public class PdfPathResponse {

    List<String> pdf_paths;

    
}

