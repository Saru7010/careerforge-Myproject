package com.careerforge.aicoach.service;

import com.careerforge.aicoach.dto.CoachRequest;
import com.careerforge.aicoach.dto.CoachResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;
import java.util.Map;

@Service
public class AiCoachService {

    @Value("${app.gemini.api-key:}")
    private String geminiApiKey;

    private final WebClient webClient;

    public AiCoachService(WebClient.Builder builder) {
        this.webClient = builder.build();
    }

    public CoachResponse getAdvice(CoachRequest req) {
        String systemContext = buildSystemContext(req.type());
        String fullPrompt = systemContext + "\n\nUser: " + req.prompt();

        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            try {
                return callGemini(fullPrompt, req.type().name());
            } catch (Exception e) {
                // Fall back to local advice
            }
        }
        return getFallbackAdvice(req);
    }

    private CoachResponse callGemini(String prompt, String type) {
        String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" + geminiApiKey;

        Map<String, Object> body = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(Map.of("text", prompt)))
                )
        );

        Map<?, ?> response = webClient.post()
                .uri(url)
                .header(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .bodyValue(body)
                .retrieve()
                .bodyToMono(Map.class)
                .block();

        if (response != null && response.containsKey("candidates")) {
            List<?> candidates = (List<?>) response.get("candidates");
            if (!candidates.isEmpty()) {
                Map<?, ?> first = (Map<?, ?>) candidates.get(0);
                Map<?, ?> content = (Map<?, ?>) first.get("content");
                List<?> parts = (List<?>) content.get("parts");
                Map<?, ?> part = (Map<?, ?>) parts.get(0);
                String text = (String) part.get("text");
                return new CoachResponse(text, type);
            }
        }
        throw new RuntimeException("Empty response from Gemini");
    }

    private CoachResponse getFallbackAdvice(CoachRequest req) {
        String advice = switch (req.type()) {
            case RESUME_ADVICE -> buildResumeAdvice(req.prompt());
            case INTERVIEW_QUESTIONS -> buildInterviewQuestions(req.prompt());
            case CAREER_GUIDANCE -> buildCareerGuidance(req.prompt());
            case GENERAL -> "Thank you for your question. Here are some general tips for your career journey in tech:\n\n" +
                    "1. **Build a strong portfolio** – Maintain active GitHub repos with clean, documented code.\n" +
                    "2. **Network actively** – Attend meetups, contribute to open source, and engage on LinkedIn.\n" +
                    "3. **Practice consistently** – Solve at least 1-2 coding problems daily on LeetCode or HackerRank.\n" +
                    "4. **Apply broadly** – Target 5-10 companies per week during placement season.\n" +
                    "5. **Prepare STAR stories** – Structure behavioral answers with Situation, Task, Action, Result.";
        };
        return new CoachResponse(advice, req.type().name());
    }

    private String buildSystemContext(CoachRequest.AdviceType type) {
        return switch (type) {
            case RESUME_ADVICE -> "You are an expert career counselor specializing in tech resumes for college students targeting top companies. Provide specific, actionable advice.";
            case INTERVIEW_QUESTIONS -> "You are an expert technical interviewer. Generate relevant practice interview questions with sample answers.";
            case CAREER_GUIDANCE -> "You are a senior tech industry mentor. Provide strategic career guidance for college students entering the tech industry.";
            case GENERAL -> "You are a helpful career assistant for college students preparing for tech placements.";
        };
    }

    private String buildResumeAdvice(String prompt) {
        return """
                ## Resume Improvement Tips
                
                Based on your question: "%s"
                
                **Key areas to focus on:**
                
                1. **Quantify achievements** – Use numbers: "Improved API response time by 40%%" instead of "Improved performance"
                2. **Action verbs** – Start bullet points with strong verbs: Developed, Implemented, Optimized, Led
                3. **ATS optimization** – Match keywords from job descriptions exactly
                4. **Project descriptions** – Include tech stack, your specific role, and measurable outcomes
                5. **Keep it concise** – 1 page for freshers/students; use white space effectively
                6. **Skills section** – List languages, frameworks, tools, and databases you're proficient in
                7. **Links matter** – Add GitHub, LinkedIn, and any live project URLs
                
                **Format tips:**
                - Use consistent font sizes (10-12pt body, 14-16pt name)
                - Reverse chronological order for all sections
                - Avoid graphics, tables, or columns (ATS unfriendly)
                """.formatted(prompt);
    }

    private String buildInterviewQuestions(String prompt) {
        return """
                ## Practice Interview Questions
                
                Based on: "%s"
                
                **Technical Questions:**
                1. Explain the difference between an array and a linked list. When would you use each?
                2. What is the time complexity of binary search and why?
                3. Describe how you would implement a LRU cache.
                4. What is the difference between REST and GraphQL?
                5. Explain SOLID principles with examples.
                
                **Behavioral Questions (STAR format):**
                1. Tell me about a challenging project you worked on. How did you overcome obstacles?
                2. Describe a time you worked in a team. What was your role?
                3. How do you prioritize tasks when you have multiple deadlines?
                4. Tell me about a time you received critical feedback. How did you respond?
                
                **Questions to ask the interviewer:**
                - What does the onboarding process look like?
                - What technologies will I be working with?
                - How does the team handle code reviews?
                """.formatted(prompt);
    }

    private String buildCareerGuidance(String prompt) {
        return """
                ## Career Guidance
                
                Regarding: "%s"
                
                **Placement Preparation Roadmap:**
                
                **3-6 months before placements:**
                - Solve 150+ LeetCode problems (focus on Arrays, Trees, DP, Graphs)
                - Build 2-3 strong projects with real-world impact
                - Update resume and LinkedIn profile
                - Apply for internships or freelance projects
                
                **1-3 months before:**
                - Apply to 50+ companies via portals and referrals
                - Practice mock interviews (Pramp, Interviewing.io)
                - Prepare company-specific questions (Glassdoor, LeetCode discuss)
                - Research companies: products, culture, tech stack
                
                **During placements:**
                - Track all applications in a spreadsheet/tool
                - Follow up professionally after interviews
                - Negotiate offers – don't accept the first offer blindly
                - Maintain a 70%+ accept rate for OA rounds
                
                **Top skills in demand:**
                - Data Structures & Algorithms, System Design
                - Full-Stack (React + Node/Spring), Cloud (AWS/GCP)
                - Machine Learning basics, SQL proficiency
                """.formatted(prompt);
    }
}
