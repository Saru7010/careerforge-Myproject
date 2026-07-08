package com.careerforge.resume.service;

import com.careerforge.resume.dto.ResumeAnalysisResponse;
import com.careerforge.resume.model.ResumeAnalysis;
import com.careerforge.resume.repository.ResumeAnalysisRepository;
import com.careerforge.user.entity.User;
import com.careerforge.user.repository.UserRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.pdfbox.Loader;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class ResumeService {

    private static final List<String> ATS_KEYWORDS = List.of(
            "experience", "education", "skills", "projects", "achievements",
            "internship", "certification", "leadership", "teamwork", "communication",
            "java", "python", "javascript", "spring", "react", "sql", "git",
            "agile", "scrum", "machine learning", "data structures", "algorithms",
            "gpa", "bachelor", "master", "university", "college"
    );

    private final ResumeAnalysisRepository resumeRepo;
    private final UserRepository userRepo;
    private final ObjectMapper objectMapper;

    @Value("${app.upload.dir:uploads/resumes}")
    private String uploadDir;

    public ResumeService(ResumeAnalysisRepository resumeRepo, UserRepository userRepo, ObjectMapper objectMapper) {
        this.resumeRepo = resumeRepo;
        this.userRepo = userRepo;
        this.objectMapper = objectMapper;
    }

    public ResumeAnalysisResponse uploadAndAnalyze(String email, MultipartFile file) throws IOException {
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Save file
        Path dirPath = Paths.get(uploadDir);
        Files.createDirectories(dirPath);
        String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename();
        Path filePath = dirPath.resolve(fileName);
        file.transferTo(filePath.toFile());

        // Parse PDF
        String text = extractText(filePath.toFile());

        // Score and suggest
        int score = computeAtsScore(text);
        List<String> suggestions = generateSuggestions(text, score);

        // Persist
        ResumeAnalysis analysis = new ResumeAnalysis();
        analysis.setUserId(user.getId());
        analysis.setOriginalFileName(file.getOriginalFilename());
        analysis.setFilePath(filePath.toString());
        analysis.setParsedText(text);
        analysis.setAtsScore(score);
        analysis.setSuggestionsJson(objectMapper.writeValueAsString(suggestions));
        analysis.setUploadedAt(LocalDateTime.now());
        ResumeAnalysis saved = resumeRepo.save(analysis);

        return ResumeAnalysisResponse.fromEntity(saved, suggestions);
    }

    public List<ResumeAnalysisResponse> getHistory(String email) {
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return resumeRepo.findByUserIdOrderByUploadedAtDesc(user.getId())
                .stream()
                .map(a -> {
                    List<String> suggestions = parseSuggestions(a.getSuggestionsJson());
                    return ResumeAnalysisResponse.fromEntity(a, suggestions);
                })
                .toList();
    }

    public Optional<ResumeAnalysisResponse> getLatest(String email) {
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return resumeRepo.findTopByUserIdOrderByUploadedAtDesc(user.getId())
                .map(a -> ResumeAnalysisResponse.fromEntity(a, parseSuggestions(a.getSuggestionsJson())));
    }

    private String extractText(File file) {
        try (PDDocument doc = Loader.loadPDF(file)) {
            PDFTextStripper stripper = new PDFTextStripper();
            return stripper.getText(doc);
        } catch (IOException e) {
            return "";
        }
    }

    private int computeAtsScore(String text) {
        if (text == null || text.isBlank()) return 0;
        String lower = text.toLowerCase();
        long matched = ATS_KEYWORDS.stream().filter(lower::contains).count();
        int base = (int) ((matched * 100.0) / ATS_KEYWORDS.size());
        // Bonus for length (reasonable resume has 300-1500 words)
        long words = Arrays.stream(text.split("\\s+")).filter(w -> !w.isBlank()).count();
        int lengthBonus = (words >= 200 && words <= 1500) ? 10 : 0;
        return Math.min(100, base + lengthBonus);
    }

    private List<String> generateSuggestions(String text, int score) {
        List<String> sugg = new ArrayList<>();
        String lower = text != null ? text.toLowerCase() : "";

        if (!lower.contains("experience")) sugg.add("Add a dedicated 'Experience' section to highlight your work history.");
        if (!lower.contains("education")) sugg.add("Include an 'Education' section with your degree, institution, and GPA.");
        if (!lower.contains("skills")) sugg.add("Add a 'Skills' section listing relevant technical and soft skills.");
        if (!lower.contains("project")) sugg.add("Add 2-3 notable projects with descriptions and outcomes.");
        if (!lower.contains("intern")) sugg.add("Mention any internships or industry experience.");
        if (!lower.contains("github") && !lower.contains("linkedin")) sugg.add("Include links to GitHub and LinkedIn profiles.");
        if (!lower.contains("achievement") && !lower.contains("award")) sugg.add("Highlight achievements, awards, or recognitions.");
        if (score < 50) sugg.add("Increase keyword density to pass ATS filters — match job description terms.");
        if (sugg.isEmpty()) sugg.add("Great resume! Ensure it's tailored for each specific job description.");
        return sugg;
    }

    private List<String> parseSuggestions(String json) {
        if (json == null) return List.of();
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return List.of();
        }
    }
}
