package com.metamorph_x.uams.service;

import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import com.metamorph_x.uams.model.Notice;
import com.metamorph_x.uams.repository.NoticeRepository;
import com.metamorph_x.uams.repository.UserRepository;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class EmailNotificationService {

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Autowired
    private NoticeRepository noticeRepository;

    @Autowired
    private UserRepository userRepository;

    public boolean sendAttendanceWarning(String studentEmail, String studentName, String courseCode, double attendancePct, long classesNeeded) {
        String subject = "URGENT: Low Attendance Warning in " + courseCode + " (< 75%)";
        String body = String.format(
                "Dear %s,\n\n" +
                "This is an automated alert from Graphic Era Hill University (Bhimtal Campus).\n" +
                "Your current attendance in course %s is %.1f%%, which is below the mandatory 75%% requirement.\n\n" +
                "You need to attend at least %d more class(es) to reach the 75%% eligibility threshold for examination.\n\n" +
                "Please meet your Course Instructor / Academic Advisor immediately.\n\n" +
                "Regards,\nOffice of Academic Affairs\nGraphic Era Hill University, Bhimtal",
                studentName, courseCode, attendancePct, classesNeeded
        );

        // 1. Send via JavaMailSender if available
        if (mailSender != null) {
            try {
                SimpleMailMessage message = new SimpleMailMessage();
                message.setTo(studentEmail);
                message.setSubject(subject);
                message.setText(body);
                mailSender.send(message);
                log.info("Sent attendance warning email to {}", studentEmail);
            } catch (Exception e) {
                log.warn("Could not dispatch SMTP email to {}: {}. Falling back to in-app notice.", studentEmail, e.getMessage());
            }
        }

        // 2. Persist in-app notice for student
        try {
            userRepository.findByEmail(studentEmail).ifPresent(u -> {
                Notice notice = Notice.builder()
                        .title(subject)
                        .content(body)
                        .postedBy(u)
                        .targetRole(com.metamorph_x.uams.model.enums.NoticeTargetRole.STUDENT)
                        .category("Attendance Warning")
                        .build();
                noticeRepository.save(notice);
            });
        } catch (Exception ex) {
            log.warn("Notice creation notice: {}", ex.getMessage());
        }

        return true;
    }
}
