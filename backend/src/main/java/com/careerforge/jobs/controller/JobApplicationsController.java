package com.careerforge.jobs.controller;

import com.careerforge.common.response.ApiResponse;
import com.careerforge.jobs.dto.*;
import com.careerforge.jobs.service.JobApplicationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/jobs")
public class JobApplicationsController {

    private final JobApplicationService service;

    public JobApplicationsController(JobApplicationService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<JobApplicationResponse>> create(
            @Valid @RequestBody CreateJobApplicationRequest req,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(service.create(userDetails.getUsername(), req)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<JobApplicationResponse>>> list(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(service.list(userDetails.getUsername())));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<JobApplicationResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody CreateJobApplicationRequest req,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(service.update(userDetails.getUsername(), id, req)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        service.delete(userDetails.getUsername(), id);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<JobStatsResponse>> stats(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(service.stats(userDetails.getUsername())));
    }
}
