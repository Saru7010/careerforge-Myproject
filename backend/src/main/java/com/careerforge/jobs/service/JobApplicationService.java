package com.careerforge.jobs.service;

import com.careerforge.jobs.dto.*;
import com.careerforge.jobs.model.JobApplication;
import com.careerforge.jobs.repository.JobApplicationRepository;
import com.careerforge.user.entity.User;
import com.careerforge.user.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class JobApplicationService {

    private final JobApplicationRepository repo;
    private final UserRepository userRepo;

    public JobApplicationService(JobApplicationRepository repo, UserRepository userRepo) {
        this.repo = repo;
        this.userRepo = userRepo;
    }

    private User getUser(String email) {
        return userRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public JobApplicationResponse create(String email, CreateJobApplicationRequest req) {
        User user = getUser(email);
        JobApplication j = new JobApplication();
        j.setUserId(user.getId());
        j.setCompanyName(req.companyName());
        j.setRoleTitle(req.roleTitle());
        j.setStatus(req.status());
        j.setAppliedOn(req.appliedOn());
        j.setNotes(req.notes());
        j.setNextStepDate(req.nextStepDate());
        j.setUrl(req.url());
        return JobApplicationResponse.fromEntity(repo.save(j));
    }

    public List<JobApplicationResponse> list(String email) {
        User user = getUser(email);
        return repo.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(JobApplicationResponse::fromEntity).toList();
    }

    public JobApplicationResponse update(String email, Long id, CreateJobApplicationRequest req) {
        User user = getUser(email);
        JobApplication j = repo.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        if (!j.getUserId().equals(user.getId())) throw new RuntimeException("Forbidden");

        j.setCompanyName(req.companyName());
        j.setRoleTitle(req.roleTitle());
        j.setStatus(req.status());
        j.setAppliedOn(req.appliedOn());
        j.setNotes(req.notes());
        j.setNextStepDate(req.nextStepDate());
        j.setUrl(req.url());
        return JobApplicationResponse.fromEntity(repo.save(j));
    }

    public void delete(String email, Long id) {
        User user = getUser(email);
        JobApplication j = repo.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        if (!j.getUserId().equals(user.getId())) throw new RuntimeException("Forbidden");
        repo.delete(j);
    }

    public JobStatsResponse stats(String email) {
        User user = getUser(email);
        long total = repo.countByUserId(user.getId());
        Map<String, Long> byStatus = Arrays.stream(JobApplication.Status.values())
                .collect(Collectors.toMap(
                        Enum::name,
                        s -> repo.countByUserIdAndStatus(user.getId(), s)
                ));
        return new JobStatsResponse(total, byStatus);
    }
}
