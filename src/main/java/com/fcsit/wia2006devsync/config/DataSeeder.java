package com.fcsit.wia2006devsync.config;

import com.fcsit.wia2006devsync.model.AdminUser;
import com.fcsit.wia2006devsync.model.CampusEvent;
import com.fcsit.wia2006devsync.model.CampusEvent.AgendaItem;
import com.fcsit.wia2006devsync.model.SubmissionItem;
import com.fcsit.wia2006devsync.repository.AdminUserRepository;
import com.fcsit.wia2006devsync.repository.CampusEventRepository;
import com.fcsit.wia2006devsync.repository.SubmissionRepository;
import com.fcsit.wia2006devsync.service.AuthService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final CampusEventRepository eventRepo;
    private final SubmissionRepository submissionRepo;
    private final AdminUserRepository adminRepo;
    private final AuthService authService;

    public DataSeeder(
            CampusEventRepository eventRepo,
            SubmissionRepository submissionRepo,
            AdminUserRepository adminRepo,
            AuthService authService) {
        this.eventRepo = eventRepo;
        this.submissionRepo = submissionRepo;
        this.adminRepo = adminRepo;
        this.authService = authService;
    }

    @Override
    public void run(String... args) {
        // 1. Default demo accounts
        seedAccount("admin.fcsit@um.edu.my", "DevSync2026!", "FCSIT Event Admin", "admin");
        seedAccount("24001234@siswa.um.edu.my", "DevSync2026!", "FCSIT Student", "student");

        // 2. 5 Group Member Accounts (role = "both" works on BOTH Student & Admin tabs)
        seedAccount("24001616@siswa.um.edu.my", "N*Col67n", "Arinah", "both");
        seedAccount("24001391@siswa.um.edu.my", "abc123", "Hasna", "both");
        seedAccount("24001507@siswa.um.edu.my", "abc123", "Ezryn", "both");
        seedAccount("24001443@siswa.um.edu.my", "abc123", "Farah", "both");
        seedAccount("25062116@siswa.um.edu.my", "abc123", "Dinda", "both");

        // 3. Seed initial December 2026 campus events if database is brand new
        if (eventRepo.count() == 0) {
            eventRepo.saveAll(List.of(
                    new CampusEvent(
                            "summit-2026", "DevSync Summit 2026",
                            "Where campus ideas become the next thing.",
                            "Build. Share. Connect.",
                            "A one-day gathering for the FCSIT builder community.",
                            "FCSIT events", "reminder", "REMINDER · 14 DEC",
                            "2026-12-14", "MON · 14 DEC", "14", "DEC",
                            "Monday, 14 December 2026", "09:00–17:00 MYT (UTC+8)",
                            "Hall A, FCSIT", "Universiti Malaya, Kuala Lumpur",
                            "Computer Science Society", "FCSIT community event",
                            "Talks & workshops",
                            "Meet student builders, explore practical tech talks, and share what you're working on. Join the Computer Science Society for a day of hands-on ideas and new connections across FCSIT.",
                            List.of(
                                    new AgendaItem("09:00", "Check-in & community breakfast"),
                                    new AgendaItem("10:00", "Lightning talks: ideas into impact"),
                                    new AgendaItem("13:00", "Build lab & project exchange"),
                                    new AgendaItem("16:00", "Demo hour & closing connections")
                            )
                    ),
                    new CampusEvent(
                            "tech-talk-dec3", "Tech talk",
                            "Practical engineering insights for FCSIT students.",
                            "Ship Better Systems.",
                            "Architecture and workflow session hosted at FCSIT.",
                            "FCSIT events", "society", "SOCIETY · 03 DEC",
                            "2026-12-03", "THU · 03 DEC", "03", "DEC",
                            "Thursday, 3 December 2026", "14:00–16:00 MYT (UTC+8)",
                            "DK1, FCSIT", "Universiti Malaya, Kuala Lumpur",
                            "FCSIT Tech Society", "Student society talk",
                            "Talks & workshops",
                            "An afternoon session covering modern software workflows, clean code habits, and real student project case studies.",
                            List.of(
                                    new AgendaItem("14:00", "Opening & speaker intro"),
                                    new AgendaItem("14:20", "Core engineering walkthrough"),
                                    new AgendaItem("15:15", "Live Q&A with students")
                            )
                    ),
                    new CampusEvent(
                            "uiux-jam-dec7", "UI/UX jam",
                            "Design systems, rapid wireframes, and critique.",
                            "Design With Clarity.",
                            "Hands-on interface sprint for student designers and builders.",
                            "FCSIT events", "society", "SOCIETY · 07 DEC",
                            "2026-12-07", "MON · 07 DEC", "07", "DEC",
                            "Monday, 7 December 2026", "10:00–13:00 MYT (UTC+8)",
                            "Lab 3, FCSIT", "Universiti Malaya, Kuala Lumpur",
                            "Multimedia Society", "Design workshop",
                            "Talks & workshops",
                            "Practice building clean layout grids, reusable components, and responsive screens for campus web and mobile apps.",
                            List.of(
                                    new AgendaItem("10:00", "Grid & color system setup"),
                                    new AgendaItem("11:00", "Rapid screen wireframing"),
                                    new AgendaItem("12:15", "Peer feedback & wrap-up")
                            )
                    ),
                    new CampusEvent(
                            "study-week-dec16", "Make room for revision",
                            "Your study-week planning starts here.",
                            "UM Study Week.",
                            "Scheduled academic study window across Universiti Malaya.",
                            "UM academic", "academic", "ACADEMIC · 16–18 DEC",
                            "2026-12-16", "WED · 16 DEC", "16", "DEC",
                            "Wednesday, 16 December 2026", "All Day · UM Academic Calendar",
                            "FCSIT & Perpustakaan Utama", "Universiti Malaya, Kuala Lumpur",
                            "UM Academic Calendar", "Official academic schedule",
                            "UM academic / holiday",
                            "Plan ahead for the revision window and verify exact semester dates against the official Universiti Malaya academic calendar.",
                            List.of(
                                    new AgendaItem("08:30", "Morning revision block"),
                                    new AgendaItem("14:00", "Group study & past-year review")
                            )
                    ),
                    new CampusEvent(
                            "code-coffee-dec21", "Code & coffee",
                            "Bring a project. Find your people.",
                            "Build Together.",
                            "Casual co-working meetup for FCSIT students.",
                            "FCSIT events", "society", "SOCIETY · 21 DEC",
                            "2026-12-21", "MON · 21 DEC", "21", "DEC",
                            "Monday, 21 December 2026", "14:00–16:00 MYT (UTC+8)",
                            "Student lounge, FCSIT", "Universiti Malaya, Kuala Lumpur",
                            "FCSIT Builder Circle", "Informal meetup",
                            "Community meetup",
                            "Bring your laptop, debug side-project issues, or compare notes on coursework and prototypes.",
                            List.of(
                                    new AgendaItem("14:00", "Open table setup & intros"),
                                    new AgendaItem("15:00", "Pair debugging & show-and-tell")
                            )
                    ),
                    new CampusEvent(
                            "christmas-dec25", "Christmas Day",
                            "Public holiday notice on the calendar.",
                            "Public Holiday.",
                            "University holiday marker for December 2026.",
                            "UM academic", "academic", "HOLIDAY · 25 DEC",
                            "2026-12-25", "FRI · 25 DEC", "25", "DEC",
                            "Friday, 25 December 2026", "All Day",
                            "Universiti Malaya", "Kuala Lumpur",
                            "UM Academic Calendar", "Holiday reference",
                            "UM academic / holiday",
                            "Marked as a holiday in the December 2026 schedule view.",
                            List.of(new AgendaItem("ALL DAY", "Holiday observance"))
                    )
            ));
        }

        // 4. Ensure January 2027 campus events exist even on pre-seeded databases
        if (!eventRepo.existsById("new-year-2027")) {
            eventRepo.saveAll(List.of(
                    new CampusEvent(
                            "new-year-2027", "New Year's Day",
                            "Public holiday notice on the calendar.",
                            "Public Holiday.",
                            "University holiday marker for January 2027.",
                            "UM academic", "academic", "HOLIDAY · 01 JAN",
                            "2027-01-01", "FRI · 01 JAN", "01", "JAN",
                            "Friday, 1 January 2027", "All Day",
                            "Universiti Malaya", "Kuala Lumpur",
                            "UM Academic Calendar", "Holiday reference",
                            "UM academic / holiday",
                            "Marked as New Year's Day public holiday across Universiti Malaya.",
                            List.of(new AgendaItem("ALL DAY", "Public holiday observance"))
                    ),
                    new CampusEvent(
                            "ai-showcase-jan2027", "FCSIT AI Project Showcase",
                            "Demo day for undergraduate AI & software prototypes.",
                            "Demo. Iterate. Ship.",
                            "New-year project showcase across FCSIT.",
                            "FCSIT events", "society", "SOCIETY · 08 JAN",
                            "2027-01-08", "FRI · 08 JAN", "08", "JAN",
                            "Friday, 8 January 2027", "10:00–15:00 MYT (UTC+8)",
                            "Dewan Kuliah 2, FCSIT", "Universiti Malaya, Kuala Lumpur",
                            "AI Student Society", "FCSIT showcase event",
                            "Talks & workshops",
                            "Explore student-built web, mobile, and AI prototypes ahead of final-week evaluations.",
                            List.of(
                                    new AgendaItem("10:00", "Booth setup & live walkthroughs"),
                                    new AgendaItem("14:00", "Peer feedback & closing remarks")
                            )
                    ),
                    new CampusEvent(
                            "final-exam-prep-jan2027", "Final Assessment Window",
                            "Semester 1 final examination & project submission period.",
                            "UM Final Assessments.",
                            "Official academic assessment window.",
                            "UM academic", "academic", "ACADEMIC · 18 JAN",
                            "2027-01-18", "MON · 18 JAN", "18", "JAN",
                            "Monday, 18 January 2027", "All Day · UM Academic Calendar",
                            "FCSIT & Exam Halls", "Universiti Malaya, Kuala Lumpur",
                            "UM Academic Calendar", "Official academic schedule",
                            "UM academic / holiday",
                            "Check Maya Portal for exact venue assignments and paper schedules.",
                            List.of(new AgendaItem("09:00", "Morning & afternoon assessment blocks"))
                    )
            ));
        }

        // 5. Seed initial submissions
        if (submissionRepo.count() == 0) {
            long now = System.currentTimeMillis();

            SubmissionItem s1 = new SubmissionItem("AI Study Circle", "AI Student Society", "Talks & workshops", "22 DEC · 14:00", "LAB 2", "Weekly peer paper reading.", "Needs Edit");
            s1.setCreatedAt(LocalDateTime.now().minusHours(3));
            s1.setSubmittedAt(now - 3 * 3600_000L);
            s1.setNeedsEditMarkedAt(now - 2 * 3600_000L);
            s1.setAdminNote("Please include expected attendance and room booking confirmation.");

            SubmissionItem s2 = new SubmissionItem("UI/UX Design Jam", "Multimedia Society", "Talks & workshops", "07 DEC · 10:00", "LAB 3", "Hands-on interface sprint.", "Approved");
            s2.setCreatedAt(LocalDateTime.now().minusHours(2));
            s2.setSubmittedAt(now - 2 * 3600_000L);

            SubmissionItem s3 = new SubmissionItem("DevSync Summit 2026", "Computer Science Society", "Talks & workshops", "14 DEC · 09:00", "HALL A", "A day of ideas, builds, and connections.", "Pending Review");
            s3.setCreatedAt(LocalDateTime.now().minusHours(1));
            s3.setSubmittedAt(now - 3600_000L);

            submissionRepo.saveAll(List.of(s1, s2, s3));
        }
    }

    private void seedAccount(String email, String rawPassword, String fullName, String role) {
        String cleanEmail = email.trim().toLowerCase();
        adminRepo.findByUsernameIgnoreCase(cleanEmail).ifPresentOrElse(
                existing -> {
                    existing.setFullName(fullName);
                    existing.setRole(role);
                    existing.setPasswordHash(authService.hashPassword(rawPassword));
                    adminRepo.save(existing);
                },
                () -> adminRepo.save(new AdminUser(
                        cleanEmail,
                        authService.hashPassword(rawPassword),
                        fullName,
                        role
                ))
        );
    }
}