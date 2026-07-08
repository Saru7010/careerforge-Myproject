-- V3__extend_modules.sql
-- Add additional columns to job_applications for richer data
ALTER TABLE job_applications
    ADD COLUMN notes          TEXT         AFTER applied_on,
    ADD COLUMN next_step_date DATE         AFTER notes,
    ADD COLUMN url            VARCHAR(500) AFTER next_step_date,
    ADD COLUMN updated_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER url;

-- Resume analysis results
CREATE TABLE resume_analyses (
    id                BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id           BIGINT UNSIGNED NOT NULL,
    original_file_name VARCHAR(255) NOT NULL,
    file_path         VARCHAR(500),
    ats_score         INT,
    parsed_text       MEDIUMTEXT,
    suggestions_json  JSON,
    uploaded_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ra_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_ra_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Manual coding problem logs (separate from coding_profiles which is for platform sync)
CREATE TABLE coding_logs (
    id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id     BIGINT UNSIGNED NOT NULL,
    title       VARCHAR(255) NOT NULL,
    platform    VARCHAR(80),
    difficulty  ENUM('EASY','MEDIUM','HARD') NOT NULL DEFAULT 'MEDIUM',
    url         VARCHAR(500),
    notes       TEXT,
    solved_at   DATE NOT NULL,
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cl_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_cl_user_date (user_id, solved_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- AI chat messages
CREATE TABLE ai_messages (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT UNSIGNED NOT NULL,
    conversation_id BIGINT UNSIGNED,
    role            ENUM('USER','ASSISTANT') NOT NULL,
    content         TEXT NOT NULL,
    advice_type     VARCHAR(50),
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_am_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_am_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
