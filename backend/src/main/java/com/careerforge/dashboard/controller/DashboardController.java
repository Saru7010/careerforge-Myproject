package com.careerforge.dashboard.controller;

import com.careerforge.coding.repository.CodingLogRepository;
import com.careerforge.common.response.ApiResponse;
import com.careerforge.jobs.model.JobApplication;
import com.careerforge.jobs.repository.JobApplicationRepository;
import com.careerforge.resume.repository.ResumeAnalysisRepository;
import com.careerforge.user.entity.User;
import com.careerforge.user.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.DayOfWeek;
import java.time.LocalDate;

@RestController
@RequestMapping("/dashboard")
public class DashboardController {

    private final UserRepository userRepo;
    private final ResumeAnalysisRepository resumeRepo;
    private final CodingLogRepository codingRepo;
    private final JobApplicationRepository jobRepo;

    public DashboardController(UserRepository userRepo,
                               ResumeAnalysisRepository resumeRepo,
                               CodingLogRepository codingRepo,
                               JobApplicationRepository jobRepo) {
        this.userRepo = userRepo;
        this.resumeRepo = resumeRepo;
        this.codingRepo = codingRepo;
        this.jobRepo = jobRepo;
    }

    @GetMapping("/summary")
    public ResponseEntity<ApiResponse<DashboardSummary>> getSummary(
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepo.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        Long uid = user.getId();

        // Latest resume ATS score
        Integer resumeScore = resumeRepo.findTopByUserIdOrderByUploadedAtDesc(uid)
                .map(r -> r.getAtsScore())
                .orElse(null);

        // Total problems solved
        int problemsSolved = (int) codingRepo.countByUserId(uid);

        // Active applications (not OFFER/REJECTED)
        int activeApps = (int) (
                jobRepo.countByUserIdAndStatus(uid, JobApplication.Status.APPLIED) +
                jobRepo.countByUserIdAndStatus(uid, JobApplication.Status.OA) +
                jobRepo.countByUserIdAndStatus(uid, JobApplication.Status.INTERVIEW) +
                jobRepo.countByUserIdAndStatus(uid, JobApplication.Status.WISHLIST)
        );

        // Interviews this week
        LocalDate weekStart = LocalDate.now().with(DayOfWeek.MONDAY);
        int interviewsThisWeek = (int) jobRepo.countByUserIdAndStatus(uid, JobApplication.Status.INTERVIEW);

        return ResponseEntity.ok(ApiResponse.ok(
                new DashboardSummary(resumeScore, problemsSolved, activeApps, interviewsThisWeek)
        ));
    }

    public record DashboardSummary(
            Integer resumeScore,
            Integer problemsSolved,
            Integer applicationsInProgress,
            Integer interviewsThisWeek
    ) {}
}
