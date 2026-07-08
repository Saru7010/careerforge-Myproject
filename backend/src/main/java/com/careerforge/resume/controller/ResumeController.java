package com.careerforge.resume.controller;

import com.careerforge.common.response.ApiResponse;
import com.careerforge.resume.dto.ResumeAnalysisResponse;
import com.careerforge.resume.service.ResumeService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/resume")
public class ResumeController {

    private final ResumeService resumeService;

    public ResumeController(ResumeService resumeService) {
        this.resumeService = resumeService;
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<ResumeAnalysisResponse>> upload(
            @RequestPart("file") MultipartFile file,
            @AuthenticationPrincipal UserDetails userDetails) throws IOException {

        if (file.isEmpty() || !isPdf(file)) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Please upload a valid PDF file."));
        }
        ResumeAnalysisResponse result = resumeService.uploadAndAnalyze(userDetails.getUsername(), file);
        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<ResumeAnalysisResponse>>> history(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(resumeService.getHistory(userDetails.getUsername())));
    }

    @GetMapping("/latest")
    public ResponseEntity<ApiResponse<ResumeAnalysisResponse>> latest(
            @AuthenticationPrincipal UserDetails userDetails) {
        return resumeService.getLatest(userDetails.getUsername())
                .map(r -> ResponseEntity.ok(ApiResponse.ok(r)))
                .orElse(ResponseEntity.ok(ApiResponse.ok(null)));
    }

    private boolean isPdf(MultipartFile file) {
        String name = file.getOriginalFilename();
        String type = file.getContentType();
        return (name != null && name.toLowerCase().endsWith(".pdf"))
                || "application/pdf".equals(type);
    }
}
