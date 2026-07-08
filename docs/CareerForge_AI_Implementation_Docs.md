# CareerForge AI — Implementation Docs (v1 Scaffold)

**Purpose of this document:** a build-ready spec for the first slice of CareerForge AI — project skeleton, auth, shell UI (landing, dashboard, sidebar, topnav), routing/protected routes, and the DB schema. Everything else (resume analyzer, coding tracker, job board, AI guidance engine) is stubbed as a placeholder route/module so the app compiles, runs, and can be extended without refactoring the foundation.

Stack: React 18 + TypeScript (Vite) · Tailwind CSS · Spring Boot 3 (Java 21) · MySQL 8 · JWT (access + refresh) · REST.

---

## 1. High-Level Architecture

```
┌─────────────────────┐        HTTPS/JSON        ┌──────────────────────────┐
│   React SPA (Vite)  │ ───────────────────────▶ │   Spring Boot API        │
│  TS, Tailwind, RTK   │ ◀─────────────────────── │  (Java 21, MVC layers)   │
└─────────────────────┘      JWT in Authorization └──────────────────────────┘
                                                            │
                                                            ▼
                                                   ┌──────────────────┐
                                                   │      MySQL 8      │
                                                   └──────────────────┘
```

Design principles:
- **Feature-first frontend** (not type-first) — each domain (`auth`, `dashboard`, `resume`, `coding`, `jobs`) owns its components, hooks, api calls, types.
- **Layered backend** — `controller → service → repository → entity`, DTOs at the boundary, no entities leaking into JSON responses.
- **Stateless auth** — JWT access token (short-lived, ~15 min) + refresh token (httpOnly cookie, 7 days), so horizontal scaling needs no sticky sessions.
- **Everything else is a placeholder** — routed, guarded, and lazily loaded, but rendering a "Coming soon" module shell, so future work slots in cleanly.

---

## 2. Repository Layout (Monorepo)

```
careerforge-ai/
├── frontend/
├── backend/
├── docs/
│   ├── CareerForge_AI_Implementation_Docs.md   ← this file
│   └── er-diagram.png (placeholder)
├── .gitignore
└── README.md
```

### 2.1 Frontend structure

```
frontend/
├── public/
│   └── favicon.svg
├── src/
│   ├── app/
│   │   ├── App.tsx                 # top-level providers + router outlet
│   │   ├── router.tsx              # route table (createBrowserRouter)
│   │   └── store.ts                # Redux Toolkit store (or Zustand — see §7.5)
│   │
│   ├── assets/                     # logos, illustrations
│   │
│   ├── components/                 # DUMB, reusable, no domain logic
│   │   ├── ui/                     # Button, Input, Card, Badge, Modal, Skeleton...
│   │   ├── layout/                 # Sidebar, TopNav, DashboardLayout, AuthLayout
│   │   └── feedback/               # Toaster, ErrorBoundary, EmptyState, Spinner
│   │
│   ├── features/                   # feature-first, domain logic lives here
│   │   ├── auth/
│   │   │   ├── api/authApi.ts
│   │   │   ├── components/ (LoginForm, RegisterForm, ForgotPasswordForm)
│   │   │   ├── hooks/useAuth.ts
│   │   │   ├── types.ts
│   │   │   └── authSlice.ts
│   │   │
│   │   ├── dashboard/
│   │   │   └── DashboardHome.tsx   # widgets grid (placeholder cards)
│   │   │
│   │   ├── resume/                 # PLACEHOLDER MODULE
│   │   │   └── ResumeAnalyzerPage.tsx
│   │   ├── coding/                 # PLACEHOLDER MODULE
│   │   │   └── CodingTrackerPage.tsx
│   │   ├── jobs/                   # PLACEHOLDER MODULE
│   │   │   └── JobApplicationsPage.tsx
│   │   ├── ai-coach/               # PLACEHOLDER MODULE
│   │   │   └── AiCoachPage.tsx
│   │   └── settings/               # PLACEHOLDER MODULE
│   │       └── SettingsPage.tsx
│   │
│   ├── pages/
│   │   ├── LandingPage.tsx
│   │   ├── NotFoundPage.tsx
│   │   └── ErrorPage.tsx
│   │
│   ├── lib/
│   │   ├── axios.ts                # axios instance + interceptors (refresh flow)
│   │   ├── queryClient.ts          # react-query client (optional, see §7.5)
│   │   └── validators.ts           # zod schemas shared across forms
│   │
│   ├── hooks/
│   │   ├── useTheme.ts             # dark/light mode
│   │   └── useToast.ts
│   │
│   ├── routes/
│   │   ├── ProtectedRoute.tsx
│   │   └── PublicOnlyRoute.tsx     # blocks /login when already authed
│   │
│   ├── context/
│   │   └── ThemeContext.tsx
│   │
│   ├── styles/
│   │   └── globals.css             # tailwind directives + CSS vars for themes
│   │
│   ├── types/
│   │   └── api.ts                  # shared API response envelopes
│   │
│   ├── config/
│   │   └── env.ts                  # import.meta.env wrapper, validated at boot
│   │
│   ├── main.tsx
│   └── vite-env.d.ts
│
├── .env.development
├── .env.production
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.json
└── vite.config.ts
```

### 2.2 Backend structure

```
backend/
├── src/main/java/com/careerforge/
│   ├── CareerForgeApplication.java
│   │
│   ├── config/
│   │   ├── SecurityConfig.java
│   │   ├── CorsConfig.java
│   │   ├── JwtProperties.java          # @ConfigurationProperties
│   │   ├── OpenApiConfig.java          # Swagger/OpenAPI
│   │   └── PasswordEncoderConfig.java
│   │
│   ├── auth/
│   │   ├── controller/AuthController.java
│   │   ├── service/AuthService.java
│   │   ├── service/impl/AuthServiceImpl.java
│   │   ├── dto/ (RegisterRequest, LoginRequest, AuthResponse, RefreshRequest)
│   │   ├── jwt/JwtTokenProvider.java
│   │   ├── jwt/JwtAuthFilter.java
│   │   └── jwt/CustomUserDetailsService.java
│   │
│   ├── user/
│   │   ├── controller/UserController.java
│   │   ├── service/UserService.java
│   │   ├── repository/UserRepository.java
│   │   ├── entity/User.java
│   │   └── dto/UserProfileResponse.java
│   │
│   ├── dashboard/
│   │   └── controller/DashboardController.java   # returns aggregate stub stats
│   │
│   ├── resume/            # PLACEHOLDER MODULE (empty controller + TODO)
│   ├── coding/             # PLACEHOLDER MODULE
│   ├── jobs/               # PLACEHOLDER MODULE
│   ├── aicoach/            # PLACEHOLDER MODULE
│   │
│   ├── common/
│   │   ├── exception/ (GlobalExceptionHandler, ApiException, ResourceNotFoundException)
│   │   ├── response/ApiResponse.java     # generic envelope { success, data, message }
│   │   └── audit/BaseEntity.java         # createdAt/updatedAt @MappedSuperclass
│   │
│   └── util/Constants.java
│
├── src/main/resources/
│   ├── application.yml
│   ├── application-dev.yml
│   ├── application-prod.yml
│   └── db/migration/                     # Flyway
│       ├── V1__init_schema.sql
│       └── V2__seed_reference_data.sql
│
├── src/test/java/com/careerforge/...
├── pom.xml
└── Dockerfile
```

---

## 3. Environment Configuration

### 3.1 Frontend `.env.development`
```
VITE_API_BASE_URL=http://localhost:8080/api/v1
VITE_APP_NAME=CareerForge AI
VITE_ENABLE_MOCKS=false
```

### 3.2 Frontend `.env.production`
```
VITE_API_BASE_URL=https://api.careerforge.ai/api/v1
VITE_APP_NAME=CareerForge AI
VITE_ENABLE_MOCKS=false
```

`src/config/env.ts` validates these at startup with zod so a missing var fails fast in dev instead of silently breaking a fetch call later.

### 3.3 Backend `application.yml` (base, profile-agnostic)
```yaml
spring:
  application:
    name: careerforge-api
  profiles:
    active: ${SPRING_PROFILES_ACTIVE:dev}
  jpa:
    hibernate:
      ddl-auto: validate      # Flyway owns schema, Hibernate only validates
    show-sql: false
    open-in-view: false
  flyway:
    enabled: true
    locations: classpath:db/migration

server:
  port: ${SERVER_PORT:8080}
  servlet:
    context-path: /api/v1

app:
  jwt:
    secret: ${JWT_SECRET}
    access-token-expiry-ms: 900000        # 15 min
    refresh-token-expiry-ms: 604800000    # 7 days
  cors:
    allowed-origins: ${CORS_ORIGINS:http://localhost:5173}
```

### 3.4 Backend `application-dev.yml`
```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/careerforge_dev?useSSL=false&serverTimezone=UTC
    username: ${DB_USERNAME:root}
    password: ${DB_PASSWORD:root}
logging:
  level:
    com.careerforge: DEBUG
```

Secrets (`JWT_SECRET`, `DB_PASSWORD`) are never committed — sourced from a local `.env` read by a launch script or from the CI/CD secret store in prod.

---

## 4. Database Schema

MySQL 8, InnoDB, `utf8mb4`. Managed via Flyway migration `V1__init_schema.sql`. Only the tables needed for auth + shell + placeholders for future modules (created now so FKs are stable, but with minimal columns).

```sql
-- V1__init_schema.sql

CREATE TABLE users (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    full_name       VARCHAR(120)  NOT NULL,
    email           VARCHAR(180)  NOT NULL UNIQUE,
    password_hash   VARCHAR(255)  NOT NULL,
    college_name    VARCHAR(180),
    branch          VARCHAR(100),
    graduation_year SMALLINT,
    role            ENUM('STUDENT','ADMIN') NOT NULL DEFAULT 'STUDENT',
    is_email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE refresh_tokens (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT UNSIGNED NOT NULL,
    token_hash      VARCHAR(255) NOT NULL,
    expires_at      DATETIME NOT NULL,
    revoked         BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_refresh_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_refresh_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Placeholder tables for future modules (kept minimal; will be extended, not
-- restructured, so relationships stay stable as features land).

CREATE TABLE resumes (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT UNSIGNED NOT NULL,
    file_url        VARCHAR(500),
    ats_score       DECIMAL(5,2),
    status          ENUM('PENDING','ANALYZED','FAILED') NOT NULL DEFAULT 'PENDING',
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_resume_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE coding_profiles (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT UNSIGNED NOT NULL,
    platform        ENUM('LEETCODE','HACKERRANK','CODEFORCES','GFG') NOT NULL,
    handle          VARCHAR(120) NOT NULL,
    problems_solved INT UNSIGNED DEFAULT 0,
    last_synced_at  DATETIME,
    CONSTRAINT fk_coding_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uq_user_platform (user_id, platform)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE job_applications (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT UNSIGNED NOT NULL,
    company_name    VARCHAR(180) NOT NULL,
    role_title      VARCHAR(180),
    status          ENUM('WISHLIST','APPLIED','OA','INTERVIEW','OFFER','REJECTED') NOT NULL DEFAULT 'WISHLIST',
    applied_on      DATE,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_job_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE ai_conversations (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT UNSIGNED NOT NULL,
    title           VARCHAR(200),
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_conv_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

**ER summary:** `users` is the hub; every domain table hangs off `user_id` with `ON DELETE CASCADE`. This keeps future modules additive — new tables (e.g. `resume_feedback`, `job_interview_rounds`) just add their own FK to an existing parent, no changes needed to `users` or the auth tables.

---

## 5. Authentication Module

### 5.1 Flow

1. `POST /auth/register` → creates user, returns access token + sets refresh token as `httpOnly` cookie.
2. `POST /auth/login` → validates credentials, same token issuance.
3. Every protected request → `Authorization: Bearer <accessToken>` header, validated by `JwtAuthFilter`.
4. On 401 from an expired access token, the frontend axios interceptor silently calls `POST /auth/refresh` (cookie-based) to mint a new access token and retries the original request once.
5. `POST /auth/logout` → revokes the refresh token server-side and clears the cookie.

### 5.2 Backend contracts

```java
// dto/RegisterRequest.java
public record RegisterRequest(
    @NotBlank @Size(max = 120) String fullName,
    @NotBlank @Email String email,
    @NotBlank @Size(min = 8, max = 72) String password,
    String collegeName,
    Integer graduationYear
) {}

// dto/LoginRequest.java
public record LoginRequest(
    @NotBlank @Email String email,
    @NotBlank String password
) {}

// dto/AuthResponse.java
public record AuthResponse(
    String accessToken,
    String tokenType,      // "Bearer"
    long expiresInMs,
    UserProfileResponse user
) {}
```

```java
// common/response/ApiResponse.java
public record ApiResponse<T>(boolean success, T data, String message) {
    public static <T> ApiResponse<T> ok(T data) { return new ApiResponse<>(true, data, null); }
    public static <T> ApiResponse<T> error(String message) { return new ApiResponse<>(false, null, message); }
}
```

```java
// auth/controller/AuthController.java
@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(
            @Valid @RequestBody RegisterRequest request,
            HttpServletResponse response) {
        AuthResponse result = authService.register(request, response);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(result));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletResponse response) {
        return ResponseEntity.ok(ApiResponse.ok(authService.login(request, response)));
    }

    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<AuthResponse>> refresh(
            @CookieValue("refreshToken") String refreshToken,
            HttpServletResponse response) {
        return ResponseEntity.ok(ApiResponse.ok(authService.refresh(refreshToken, response)));
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(
            @CookieValue(value = "refreshToken", required = false) String refreshToken,
            HttpServletResponse response) {
        authService.logout(refreshToken, response);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserProfileResponse>> me(@AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.ok(authService.getCurrentUser(principal.getUsername())));
    }
}
```

```java
// config/SecurityConfig.java
@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;
    private final CustomUserDetailsService userDetailsService;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(Customizer.withDefaults())
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/auth/**", "/swagger-ui/**", "/v3/api-docs/**").permitAll()
                .anyRequest().authenticated())
            .authenticationProvider(daoAuthProvider())
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean
    public DaoAuthenticationProvider daoAuthProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userDetailsService);
        provider.setPasswordEncoder(new BCryptPasswordEncoder());
        return provider;
    }
}
```

```java
// auth/jwt/JwtAuthFilter.java
@Component
@RequiredArgsConstructor
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtTokenProvider tokenProvider;
    private final CustomUserDetailsService userDetailsService;

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String header = req.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7);
            if (tokenProvider.validateToken(token)) {
                String email = tokenProvider.getEmailFromToken(token);
                UserDetails user = userDetailsService.loadUserByUsername(email);
                var authToken = new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities());
                SecurityContextHolder.getContext().setAuthentication(authToken);
            }
        }
        chain.doFilter(req, res);
    }
}
```

### 5.3 Frontend auth module

```ts
// features/auth/types.ts
export interface User {
  id: number;
  fullName: string;
  email: string;
  collegeName?: string;
  graduationYear?: number;
  role: "STUDENT" | "ADMIN";
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresInMs: number;
  user: User;
}
```

```ts
// lib/axios.ts
import axios from "axios";
import { env } from "@/config/env";
import { store } from "@/app/store";
import { setAccessToken, logout } from "@/features/auth/authSlice";

export const api = axios.create({
  baseURL: env.VITE_API_BASE_URL,
  withCredentials: true, // send refreshToken httpOnly cookie
});

api.interceptors.request.use((config) => {
  const token = store.getState().auth.accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let isRefreshing = false;
let queue: Array<() => void> = [];

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      if (!isRefreshing) {
        isRefreshing = true;
        try {
          const { data } = await api.post("/auth/refresh");
          store.dispatch(setAccessToken(data.data.accessToken));
          queue.forEach((cb) => cb());
          queue = [];
        } catch (e) {
          store.dispatch(logout());
          return Promise.reject(e);
        } finally {
          isRefreshing = false;
        }
      }
      return new Promise((resolve) => {
        queue.push(() => resolve(api(original)));
      });
    }
    return Promise.reject(error);
  }
);
```

```ts
// features/auth/api/authApi.ts
import { api } from "@/lib/axios";
import type { AuthResponse } from "../types";

export const authApi = {
  register: (payload: RegisterPayload) =>
    api.post<ApiEnvelope<AuthResponse>>("/auth/register", payload),
  login: (payload: LoginPayload) =>
    api.post<ApiEnvelope<AuthResponse>>("/auth/login", payload),
  me: () => api.get<ApiEnvelope<User>>("/auth/me"),
  logout: () => api.post("/auth/logout"),
};
```

```ts
// features/auth/hooks/useAuth.ts — thin hook wrapping the slice + api calls
// Handles: login(), register(), logout(), isAuthenticated, isLoading, error
// (implementation mirrors authApi + dispatches to authSlice; loading/error
// state modeled as { status: 'idle'|'loading'|'succeeded'|'failed', error }).
```

Validation uses `zod` + `react-hook-form`:

```ts
// lib/validators.ts (excerpt)
import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const registerSchema = z.object({
  fullName: z.string().min(2, "Name is too short"),
  email: z.string().email("Enter a valid email"),
  password: z
    .string()
    .min(8, "At least 8 characters")
    .regex(/[A-Z]/, "Add an uppercase letter")
    .regex(/[0-9]/, "Add a number"),
  collegeName: z.string().optional(),
  graduationYear: z.coerce.number().int().min(2024).max(2030).optional(),
});
```

Every form (`LoginForm`, `RegisterForm`) follows the same pattern: `useForm({ resolver: zodResolver(schema) })`, disabled submit button + spinner while `isSubmitting`, inline field errors, and a toast on API failure (`useToast().error(message)`).

---

## 6. Routing & Protected Routes

```tsx
// app/router.tsx
import { createBrowserRouter } from "react-router-dom";
import { lazy, Suspense } from "react";
import ProtectedRoute from "@/routes/ProtectedRoute";
import PublicOnlyRoute from "@/routes/PublicOnlyRoute";
import DashboardLayout from "@/components/layout/DashboardLayout";
import PageLoader from "@/components/feedback/PageLoader";

const LandingPage = lazy(() => import("@/pages/LandingPage"));
const LoginPage = lazy(() => import("@/features/auth/components/LoginPage"));
const RegisterPage = lazy(() => import("@/features/auth/components/RegisterPage"));
const DashboardHome = lazy(() => import("@/features/dashboard/DashboardHome"));
const ResumeAnalyzerPage = lazy(() => import("@/features/resume/ResumeAnalyzerPage"));
const CodingTrackerPage = lazy(() => import("@/features/coding/CodingTrackerPage"));
const JobApplicationsPage = lazy(() => import("@/features/jobs/JobApplicationsPage"));
const AiCoachPage = lazy(() => import("@/features/ai-coach/AiCoachPage"));
const SettingsPage = lazy(() => import("@/features/settings/SettingsPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

const withSuspense = (el: JSX.Element) => <Suspense fallback={<PageLoader />}>{el}</Suspense>;

export const router = createBrowserRouter([
  { path: "/", element: withSuspense(<LandingPage />) },

  {
    element: <PublicOnlyRoute />,
    children: [
      { path: "/login", element: withSuspense(<LoginPage />) },
      { path: "/register", element: withSuspense(<RegisterPage />) },
    ],
  },

  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { path: "/dashboard", element: withSuspense(<DashboardHome />) },
          { path: "/resume", element: withSuspense(<ResumeAnalyzerPage />) },
          { path: "/coding", element: withSuspense(<CodingTrackerPage />) },
          { path: "/jobs", element: withSuspense(<JobApplicationsPage />) },
          { path: "/ai-coach", element: withSuspense(<AiCoachPage />) },
          { path: "/settings", element: withSuspense(<SettingsPage />) },
        ],
      },
    ],
  },

  { path: "*", element: withSuspense(<NotFoundPage />) },
]);
```

```tsx
// routes/ProtectedRoute.tsx
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/features/auth/hooks/useAuth";
import PageLoader from "@/components/feedback/PageLoader";

export default function ProtectedRoute() {
  const { isAuthenticated, isBootstrapping } = useAuth();
  const location = useLocation();

  if (isBootstrapping) return <PageLoader />;
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <Outlet />;
}
```

```tsx
// routes/PublicOnlyRoute.tsx
// Same shape, inverted: if isAuthenticated, redirect to "/dashboard".
```

`isBootstrapping` covers the initial page-load moment where the app calls `GET /auth/me` (using the refresh cookie) to silently restore a session before deciding to redirect — this avoids a flash-redirect-to-login on refresh.

---

## 7. UI: Landing Page, Dashboard Layout, Sidebar, Top Nav

### 7.1 Design language
- Typeface: `Inter` (or `Geist` if available) for UI, tabular numerals for stats.
- Palette: near-black/near-white neutrals (Linear-style), one accent (indigo/violet), semantic colors for status chips (applied/interview/offer/rejected).
- Motion: subtle — 150–200ms ease-out on hover/press, no bouncy transitions.
- Density: compact but breathable — 8px spacing scale, 12px radius on cards, 8px on inputs/buttons.

### 7.2 Theming (dark/light)

```ts
// context/ThemeContext.tsx
type Theme = "light" | "dark";

// Persists to localStorage("cf-theme"), defaults to system preference via
// window.matchMedia("(prefers-color-scheme: dark)"). Toggling adds/removes
// the "dark" class on <html>, and Tailwind is configured with darkMode: "class".
```

```ts
// tailwind.config.ts (excerpt)
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: "hsl(var(--primary))",
        muted: "hsl(var(--muted))",
        border: "hsl(var(--border))",
        success: "#16a34a",
        warning: "#d97706",
        danger: "#dc2626",
      },
      borderRadius: { card: "12px", control: "8px" },
    },
  },
};
```

```css
/* styles/globals.css (excerpt) */
:root {
  --background: 0 0% 100%;
  --foreground: 222 20% 10%;
  --primary: 243 75% 59%;
  --muted: 220 14% 96%;
  --border: 220 13% 91%;
}
.dark {
  --background: 222 20% 8%;
  --foreground: 210 20% 96%;
  --primary: 243 80% 68%;
  --muted: 222 15% 14%;
  --border: 222 15% 18%;
}
```

### 7.3 Landing Page (`pages/LandingPage.tsx`)

Sections, top to bottom:
1. **Nav bar** — logo, "Features / How it works / Pricing" anchors, theme toggle, "Log in" + "Get started" CTA.
2. **Hero** — headline ("Your AI-powered career operating system for placements"), subcopy, primary CTA → `/register`, secondary → scroll to demo. Right side: a stylized dashboard preview graphic/mockup.
3. **Trust bar** — "Built for students at IITs, NITs & top engineering colleges" style strip (logos as placeholders).
4. **Feature grid** (4 cards, icon + title + one-line description): Resume Intelligence, Coding Progress Tracker, Job Application Pipeline, AI Career Coach — each links to its (placeholder) module so the routing is exercised end-to-end.
5. **How it works** — 3-step horizontal timeline (Connect your profile → Track everything in one place → Get AI-guided next actions).
6. **CTA banner** — "Start preparing smarter today" + register button.
7. **Footer** — links, socials, © year.

Component reuse: `Button`, `Card`, `Badge`, `ThemeToggle` from `components/ui`.

### 7.4 Dashboard Layout

```tsx
// components/layout/DashboardLayout.tsx
export default function DashboardLayout() {
  return (
    <div className="flex h-screen bg-background text-foreground">
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0">
        <TopNav />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
```

### 7.5 Sidebar

```tsx
// components/layout/Sidebar.tsx
const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, to: "/dashboard" },
  { label: "Resume Analyzer", icon: FileText, to: "/resume" },
  { label: "Coding Tracker", icon: Code2, to: "/coding" },
  { label: "Job Applications", icon: Briefcase, to: "/jobs" },
  { label: "AI Career Coach", icon: Sparkles, to: "/ai-coach" },
  { label: "Settings", icon: Settings, to: "/settings" },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <aside className={cn(
      "hidden md:flex flex-col border-r border-border bg-background transition-all",
      collapsed ? "w-16" : "w-64"
    )}>
      <div className="flex items-center gap-2 px-4 h-14">
        <Logo />
        {!collapsed && <span className="font-semibold">CareerForge AI</span>}
      </div>
      <nav className="flex-1 px-2 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => cn(
              "flex items-center gap-3 rounded-control px-3 py-2 text-sm font-medium transition-colors",
              isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"
            )}
          >
            <item.icon className="h-4 w-4 shrink-0" />
            {!collapsed && item.label}
          </NavLink>
        ))}
      </nav>
      <button onClick={() => setCollapsed((c) => !c)} className="m-2 self-end p-2 rounded-control hover:bg-muted">
        {collapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
      </button>
    </aside>
  );
}
```

Mobile: sidebar becomes a slide-over `Sheet` triggered by a hamburger button in `TopNav`, reusing the same `navItems` array (single source of truth, no duplicated menu logic).

### 7.6 Top Navigation

```tsx
// components/layout/TopNav.tsx
export default function TopNav() {
  const { user } = useAuth();
  return (
    <header className="flex h-14 items-center justify-between border-b border-border px-4">
      <div className="flex items-center gap-2 md:hidden">
        <MobileSidebarTrigger />
        <Logo compact />
      </div>
      <SearchBar className="hidden md:block w-72" placeholder="Search companies, problems, resumes..." />
      <div className="flex items-center gap-3">
        <ThemeToggle />
        <NotificationsButton />
        <UserMenu user={user} onLogout={logout} />
      </div>
    </header>
  );
}
```

`UserMenu` is a dropdown (avatar/initials → name, email, "Profile settings", "Log out"). `NotificationsButton` is a stubbed bell icon with an empty-state popover for now.

### 7.7 Dashboard Home (placeholder widgets)

`DashboardHome.tsx` renders a responsive grid of `StatCard`s (Resume Score, Problems Solved, Applications in Progress, Interviews This Week) sourced from a stub `GET /dashboard/summary` endpoint that returns zeros/nulls until real modules feed it — this keeps the page real, not a "lorem ipsum" mock, while clearly marked `// TODO: wire to resume/coding/jobs services once built`.

### 7.8 State management note
Given the scope (auth session + light UI state), **Redux Toolkit** is used only for `authSlice` and `uiSlice` (theme, sidebar collapse); server data fetching for future modules should use **TanStack Query** (`@tanstack/react-query`) rather than stuffing API caches into Redux — keeps the placeholder modules trivial to wire up later (`useQuery(['resumes'], resumeApi.list)`).

---

## 8. Shared UI Primitives (`components/ui/`)

Minimum set to build now, each: typed props, forwardRef, `class-variance-authority` (cva) for variants, accessible (labels, focus rings, aria attributes):

| Component | Variants |
|---|---|
| `Button` | primary, secondary, ghost, destructive, outline · sizes sm/md/lg · loading state (spinner + disabled) |
| `Input` / `PasswordInput` | with label, helper text, error state |
| `Card` | header/body/footer slots |
| `Badge` | neutral/success/warning/danger (used for job-application status chips later) |
| `Modal` / `Sheet` | headless, portal-based |
| `Skeleton` | for loading states (cards, table rows, text lines) |
| `Toaster` | wraps `sonner` or `react-hot-toast`; `useToast()` exposes `.success()/.error()/.info()` |
| `Spinner` | inline + full-page variants |
| `EmptyState` | icon + title + description + optional CTA, used by every placeholder module |

### 8.1 Placeholder module pattern

Every stub page (`ResumeAnalyzerPage`, `CodingTrackerPage`, `JobApplicationsPage`, `AiCoachPage`, `SettingsPage`) shares one composition so the app never looks broken or unfinished mid-navigation:

```tsx
// features/resume/ResumeAnalyzerPage.tsx
export default function ResumeAnalyzerPage() {
  return (
    <PageHeader title="Resume Analyzer" description="AI-powered resume scoring and feedback">
      <EmptyState
        icon={FileText}
        title="Resume Analyzer is coming soon"
        description="Upload your resume to get an ATS score, keyword gaps, and section-by-section feedback."
        actionLabel="Notify me when it's ready"
      />
    </PageHeader>
  );
}
```

---

## 9. Error Handling, Loading States, Toasts — conventions

- **Backend:** `GlobalExceptionHandler` (`@RestControllerAdvice`) maps `MethodArgumentNotValidException` → 400 with field-level errors, `ResourceNotFoundException` → 404, `BadCredentialsException` → 401, anything unhandled → 500 with a generic message (no stack traces leaked to clients). All responses use the `ApiResponse<T>` envelope, including errors (`success: false, message: "..."`).
- **Frontend:** a top-level `ErrorBoundary` wraps the router outlet for render-time crashes → falls back to `ErrorPage` with a "Reload" action. API errors are surfaced via `useToast().error(err.response?.data?.message ?? "Something went wrong")`, never a raw console-only failure. Every async page/component has three explicit states — loading (`Skeleton`/`Spinner`), error (inline message + retry), and empty (`EmptyState`) — modeled consistently rather than ad hoc per page.

---

## 10. README.md (initial, place at repo root)

```markdown
# CareerForge AI

An AI-powered career operating system for college students preparing for placements —
track resume quality, coding practice, job applications, and get personalized AI guidance,
all in one place.

## Status
🚧 Early scaffold — authentication, dashboard shell, and routing are implemented.
Resume Analyzer, Coding Tracker, Job Pipeline, and AI Coach are placeholder modules,
routed and guarded, awaiting their backend + UI implementation.

## Tech Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Redux Toolkit, TanStack Query
- **Backend:** Spring Boot 3 (Java 21), Spring Security, JWT, Flyway
- **Database:** MySQL 8

## Monorepo layout
    frontend/   React SPA
    backend/    Spring Boot API
    docs/       Architecture & implementation docs

## Getting started

### Prerequisites
- Node.js ≥ 20, Java 21, MySQL 8

### Backend
    cd backend
    cp src/main/resources/application-dev.yml.example src/main/resources/application-dev.yml
    ./mvnw spring-boot:run

### Frontend
    cd frontend
    cp .env.development.example .env.development
    npm install
    npm run dev

App runs at http://localhost:5173, API at http://localhost:8080/api/v1.

## Modules
| Module | Status |
|---|---|
| Authentication | ✅ Implemented |
| Dashboard shell | ✅ Implemented |
| Resume Analyzer | 🔜 Placeholder |
| Coding Progress Tracker | 🔜 Placeholder |
| Job Application Pipeline | 🔜 Placeholder |
| AI Career Coach | 🔜 Placeholder |

## Contributing
Feature branches off `main`, conventional commits, PR review required before merge.

## License
Proprietary — all rights reserved.
```

---

## 11. Build Order (recommended, for whoever implements this next)

1. Scaffold both repos (`npm create vite@latest`, `spring init`), wire Tailwind + Spring Security dependencies.
2. Flyway `V1__init_schema.sql` → confirm migration runs clean against a local MySQL instance.
3. Backend: `User` entity → `UserRepository` → `AuthService`/`JwtTokenProvider`/`AuthController` → Postman-test register/login/refresh/logout/me.
4. Frontend: `axios` instance + interceptor → `authSlice` → `LoginForm`/`RegisterForm` with zod validation → confirm end-to-end login against the real API.
5. `ProtectedRoute`/`PublicOnlyRoute` + router table → confirm redirect behavior on refresh, logout, and direct URL access.
6. Layout shell: `DashboardLayout`, `Sidebar`, `TopNav`, theme context → confirm dark/light + mobile collapse.
7. Landing page (marketing-only, no auth dependency) → wire CTAs to `/register` and `/login`.
8. Placeholder modules (`EmptyState` pattern) for resume/coding/jobs/ai-coach/settings → confirm all nav links resolve and are guarded.
9. Global error boundary + toaster wiring → intentionally trigger a 401/500 to confirm the UX end-to-end.

---

*End of v1 scaffold docs. Extend §4 (schema) and §8 (placeholder pages) incrementally as each real module (resume analyzer, coding tracker, job pipeline, AI coach) is built — the foundation here is designed not to need rework when that happens.*
