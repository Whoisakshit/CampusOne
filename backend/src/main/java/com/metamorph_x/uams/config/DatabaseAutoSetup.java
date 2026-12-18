package com.metamorph_x.uams.config;

import java.nio.charset.StandardCharsets;
import javax.sql.DataSource;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.stereotype.Component;
import org.springframework.util.StreamUtils;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * On the first start (local "dev" profile only) creates the schema and loads the
 * Graphic Era Hill University demo data. Runs before DataInitializer.
 * Skipped when the users table already contains rows, or when
 * uams.db.auto-setup=false.
 */
@Component
@Order(1)
@Profile("dev")
@RequiredArgsConstructor
@Slf4j
public class DatabaseAutoSetup implements CommandLineRunner {

    private final DataSource dataSource;

    @Value("${uams.db.auto-setup:true}")
    private boolean enabled;

    @Override
    public void run(String... args) {
        if (!enabled) {
            return;
        }

        JdbcTemplate jdbc = new JdbcTemplate(dataSource);

        try {
            Integer users = jdbc.queryForObject("SELECT COUNT(*) FROM users", Integer.class);
            if (users != null && users > 0) {
                log.info("Database already has data - verifying schema migrations & views...");
                ensureMigrations(jdbc);
                return;
            }
        } catch (Exception ignored) {
            // users table does not exist yet - continue with the setup
        }

        log.info("Setting up the UAMS database (schema + GEHU demo data)...");

        try {
            ResourceDatabasePopulator core = new ResourceDatabasePopulator();
            core.setSqlScriptEncoding("UTF-8");
            core.addScript(new ClassPathResource("db/uams.sql"));
            core.addScript(new ClassPathResource("db/seed_data.sql"));
            core.execute(dataSource);
            log.info("Schema and demo data loaded.");
        } catch (Exception e) {
            log.error("Automatic database setup failed: {}. Drop the 'uams' database and restart to retry.", e.getMessage());
            return;
        }

        try {
            ResourceDatabasePopulator views = new ResourceDatabasePopulator();
            views.setSqlScriptEncoding("UTF-8");
            views.addScript(new ClassPathResource("db/views.sql"));
            views.execute(dataSource);
        } catch (Exception e) {
            log.warn("Could not create database views: {}", e.getMessage());
        }

        runDelimited(jdbc, "db/triggers.sql");
        runDelimited(jdbc, "db/procedures.sql");
        log.info("Database setup finished.");
    }

    /** Runs a script that uses DELIMITER $$ (triggers / stored procedures). */
    private void runDelimited(JdbcTemplate jdbc, String path) {
        try {
            String raw = StreamUtils.copyToString(new ClassPathResource(path).getInputStream(), StandardCharsets.UTF_8);
            StringBuilder cleaned = new StringBuilder();
            for (String line : raw.split("\\R")) {
                String t = line.trim();
                if (t.startsWith("--") || t.toUpperCase().startsWith("DELIMITER") || t.toUpperCase().startsWith("USE ")) {
                    continue;
                }
                cleaned.append(line).append('\n');
            }
            for (String statement : cleaned.toString().split("\\$\\$")) {
                String sql = statement.trim();
                if (!sql.isEmpty()) {
                    jdbc.execute(sql);
                }
            }
        } catch (Exception e) {
            log.warn("Could not run {}: {}", path, e.getMessage());
        }
    }

    private void ensureMigrations(JdbcTemplate jdbc) {
        try {
            // 1. Audit logs table
            jdbc.execute("CREATE TABLE IF NOT EXISTS audit_logs (" +
                    "id BIGINT AUTO_INCREMENT PRIMARY KEY, " +
                    "table_name VARCHAR(50) NOT NULL, " +
                    "action VARCHAR(20) NOT NULL, " +
                    "record_id VARCHAR(50) NOT NULL, " +
                    "changed_by VARCHAR(150), " +
                    "old_values TEXT, " +
                    "new_values TEXT, " +
                    "created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB;");

            // 2. Approval requests table
            jdbc.execute("CREATE TABLE IF NOT EXISTS approval_requests (" +
                    "id CHAR(36) PRIMARY KEY, " +
                    "student_id CHAR(36) NOT NULL, " +
                    "request_type VARCHAR(50) NOT NULL, " +
                    "status VARCHAR(50) NOT NULL DEFAULT 'PENDING_ADVISOR', " +
                    "reason TEXT NOT NULL, " +
                    "details TEXT, " +
                    "advisor_id CHAR(36), " +
                    "advisor_remarks TEXT, " +
                    "advisor_action_at TIMESTAMP NULL, " +
                    "hod_id CHAR(36), " +
                    "hod_remarks TEXT, " +
                    "hod_action_at TIMESTAMP NULL, " +
                    "created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, " +
                    "updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, " +
                    "CONSTRAINT fk_approval_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE) ENGINE=InnoDB;");

            // 3. Ensure grading_policies table and column support 10.0 scale
            try {
                jdbc.execute("ALTER TABLE grading_policies MODIFY grade_point DECIMAL(5,2) NOT NULL;");
            } catch (Exception ignored) {}

            Integer policyCount = 0;
            try {
                policyCount = jdbc.queryForObject("SELECT COUNT(*) FROM grading_policies WHERE grade_point >= 8.0", Integer.class);
            } catch (Exception ignored) {}

            if (policyCount == null || policyCount == 0) {
                log.info("Migrating grading_policies to GEHU 10-point scale...");
                jdbc.execute("DELETE FROM grading_policies;");
                jdbc.execute("INSERT INTO grading_policies (min_marks, max_marks, grade, grade_point, remarks) VALUES " +
                        "(90.00, 100.00, 'O', 10.00, 'Outstanding'), " +
                        "(80.00, 89.99, 'A+', 9.00, 'Excellent'), " +
                        "(70.00, 79.99, 'A', 8.00, 'Very Good'), " +
                        "(60.00, 69.99, 'B+', 7.00, 'Good'), " +
                        "(55.00, 59.99, 'B', 6.00, 'Above Average'), " +
                        "(50.00, 54.99, 'C', 5.00, 'Average'), " +
                        "(40.00, 49.99, 'P', 4.00, 'Pass'), " +
                        "(0.00, 39.99, 'F', 0.00, 'Fail');");
            }

            // 4. Update student genders if null
            jdbc.execute("UPDATE users SET gender = 'Male' WHERE role = 'STUDENT' AND (gender IS NULL OR gender = '' OR gender = '---');");

            // 5. Assign Fall 2026 courses to Dr. Anita Bhatt (GEHU-BH-006)
            try {
                jdbc.execute("UPDATE course_offerings SET faculty_id = '22593f61-14e8-55d8-99f4-9fd165d11f92' " +
                        "WHERE id IN ('36ee5276-585e-54ea-9091-a0f1376f8b2f', '61463a78-0dac-5f40-98c0-e81d146bcd44');");
            } catch (Exception e) {
                log.warn("Could not update faculty course assignment: {}", e.getMessage());
            }

            // 6. Assign Advisees to Dr. Anita Bhatt
            try {
                jdbc.execute("UPDATE students SET advisor_id = '22593f61-14e8-55d8-99f4-9fd165d11f92' " +
                        "WHERE id IN ('c66ce649-7865-5bf4-8f10-b998f1a9337d', 'e919abac-81c9-5ad5-b466-dae4bfae9b42', " +
                        "'3623aec2-ec95-5916-bf28-7a3f04c3da16', 'faa6a06b-2f08-54ea-b6ec-10a45d6f4f13', " +
                        "'20ce8a5f-cf54-58f5-b14c-58a2aaa9e111') OR advisor_id IS NULL;");
            } catch (Exception e) {
                log.warn("Could not assign advisees to Dr. Anita Bhatt: {}", e.getMessage());
            }

            // 7. Fix any broken/dummy placeholder password hashes in users table
            try {
                // Set valid bcrypt hash for admin123 on admins
                jdbc.execute("UPDATE users SET password_hash = '$2b$10$dROac5YdBIEimoNcaWIkm.80odBxE16OE3KxSg60wafwDaMMia4s.' " +
                        "WHERE email LIKE 'admin%@gehu.ac.in' AND (password_hash LIKE '%abcdefghijkl%' OR password_hash NOT LIKE '$2%');");
                // Set valid bcrypt hash for registrar123 on registrar
                jdbc.execute("UPDATE users SET password_hash = '$2b$10$N9qo8uLOickgx2ZMRZoMyeyDORsmNZ8cda2uw5TxHxdx.v4ZQQxtS' " +
                        "WHERE email = 'registrar@gehu.ac.in' AND (password_hash LIKE '%abcdefghijkl%' OR password_hash NOT LIKE '$2%');");
                // Set valid bcrypt hash for faculty123 on faculty
                jdbc.execute("UPDATE users SET password_hash = '$2b$10$N9qo8uLOickgx2ZMRZoMye0NFTPlnRy2O6zWIYZuO3saGuMGALQ4C' " +
                        "WHERE role = 'FACULTY' AND (password_hash LIKE '%abcdefghijkl%' OR password_hash NOT LIKE '$2%');");
                // Set valid bcrypt hash for student123 on students
                jdbc.execute("UPDATE users SET password_hash = '$2b$10$KBR/yOFJH1VdtoqGtPCjiusPTZimjkUM/MrwL8CQRbXXWEheGylAa' " +
                        "WHERE role = 'STUDENT' AND (password_hash LIKE '%abcdefghijkl%' OR password_hash NOT LIKE '$2%');");
            } catch (Exception e) {
                log.warn("Could not patch user password hashes: {}", e.getMessage());
            }

            // 8. Re-run views and triggers
            ResourceDatabasePopulator views = new ResourceDatabasePopulator();
            views.setSqlScriptEncoding("UTF-8");
            views.addScript(new ClassPathResource("db/views.sql"));
            views.execute(dataSource);

            runDelimited(jdbc, "db/triggers.sql");
            log.info("Database migrations & DBMS PBL views/triggers successfully verified.");
        } catch (Exception e) {
            log.warn("Migration step notice: {}", e.getMessage());
        }
    }
}
