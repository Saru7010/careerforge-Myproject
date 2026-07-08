package com.careerforge.coding.controller;

import com.careerforge.coding.dto.*;
import com.careerforge.coding.service.CodingService;
import com.careerforge.common.response.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/coding")
public class CodingController {

    private final CodingService codingService;

    public CodingController(CodingService codingService) {
        this.codingService = codingService;
    }

    @PostMapping("/problems")
    public ResponseEntity<ApiResponse<CodingLogResponse>> create(
            @Valid @RequestBody CreateCodingLogRequest req,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(codingService.create(userDetails.getUsername(), req)));
    }

    @GetMapping("/problems")
    public ResponseEntity<ApiResponse<List<CodingLogResponse>>> list(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(codingService.list(userDetails.getUsername())));
    }

    @DeleteMapping("/problems/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        codingService.delete(userDetails.getUsername(), id);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<CodingStatsResponse>> stats(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(codingService.stats(userDetails.getUsername())));
    }
}
