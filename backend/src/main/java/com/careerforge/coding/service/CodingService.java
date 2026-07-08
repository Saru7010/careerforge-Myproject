package com.careerforge.coding.service;

import com.careerforge.coding.dto.*;
import com.careerforge.coding.model.CodingLog;
import com.careerforge.coding.repository.CodingLogRepository;
import com.careerforge.user.entity.User;
import com.careerforge.user.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CodingService {

    private final CodingLogRepository repo;
    private final UserRepository userRepo;

    public CodingService(CodingLogRepository repo, UserRepository userRepo) {
        this.repo = repo;
        this.userRepo = userRepo;
    }

    private User getUser(String email) {
        return userRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public CodingLogResponse create(String email, CreateCodingLogRequest req) {
        User user = getUser(email);
        CodingLog log = new CodingLog();
        log.setUserId(user.getId());
        log.setTitle(req.title());
        log.setPlatform(req.platform());
        log.setDifficulty(req.difficulty());
        log.setUrl(req.url());
        log.setNotes(req.notes());
        log.setSolvedAt(req.solvedAt());
        return CodingLogResponse.fromEntity(repo.save(log));
    }

    public List<CodingLogResponse> list(String email) {
        User user = getUser(email);
        return repo.findByUserIdOrderBySolvedAtDesc(user.getId())
                .stream().map(CodingLogResponse::fromEntity).toList();
    }

    public void delete(String email, Long id) {
        User user = getUser(email);
        CodingLog log = repo.findById(id).orElseThrow(() -> new RuntimeException("Log not found"));
        if (!log.getUserId().equals(user.getId())) throw new RuntimeException("Forbidden");
        repo.delete(log);
    }

    public CodingStatsResponse stats(String email) {
        User user = getUser(email);
        Long uid = user.getId();

        long total = repo.countByUserId(uid);
        long today = repo.countByUserIdAndSolvedAt(uid, LocalDate.now());

        LocalDate weekStart = LocalDate.now().minusDays(6);
        List<CodingLog> weekLogs = repo.findByUserIdAndSolvedAtAfter(uid, weekStart);
        long thisWeek = weekLogs.size();

        Map<String, Long> byDifficulty = weekLogs.stream()
                .collect(Collectors.groupingBy(
                        l -> l.getDifficulty().name(),
                        Collectors.counting()
                ));

        // Build last 7 days chart data
        DateTimeFormatter fmt = DateTimeFormatter.ISO_LOCAL_DATE;
        Map<String, Long> countMap = weekLogs.stream()
                .collect(Collectors.groupingBy(
                        l -> l.getSolvedAt().format(fmt),
                        Collectors.counting()
                ));
        List<CodingStatsResponse.DailyCount> last7Days = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            String day = LocalDate.now().minusDays(i).format(fmt);
            last7Days.add(new CodingStatsResponse.DailyCount(day, countMap.getOrDefault(day, 0L)));
        }

        return new CodingStatsResponse(total, today, thisWeek, byDifficulty, last7Days);
    }
}
