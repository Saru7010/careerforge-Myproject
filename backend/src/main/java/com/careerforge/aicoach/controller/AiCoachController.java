package com.careerforge.aicoach.controller;

import com.careerforge.aicoach.dto.CoachRequest;
import com.careerforge.aicoach.dto.CoachResponse;
import com.careerforge.aicoach.service.AiCoachService;
import com.careerforge.common.response.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/ai-coach")
public class AiCoachController {

    private final AiCoachService aiCoachService;

    public AiCoachController(AiCoachService aiCoachService) {
        this.aiCoachService = aiCoachService;
    }

    @PostMapping("/ask")
    public ResponseEntity<ApiResponse<CoachResponse>> ask(
            @Valid @RequestBody CoachRequest req) {
        CoachResponse response = aiCoachService.getAdvice(req);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }
}
