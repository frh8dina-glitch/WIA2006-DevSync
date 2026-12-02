package com.fcsit.wia2006devsync.controller;

import com.fcsit.wia2006devsync.model.CampusEvent;
import com.fcsit.wia2006devsync.model.CampusEvent.AgendaItem;
import com.fcsit.wia2006devsync.model.SubmissionItem;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@RestController
@RequestMapping("/api")
public class DevSyncController {

    private final List<CampusEvent> events = new ArrayList<>(List.of(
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

    private final List<SubmissionItem> submissions = new ArrayList<>(List.of(
            new SubmissionItem("DevSync Summit 2026", "Computer Science Society", "Talks & workshops", "14 DEC · 09:00", "HALL A", "A day of ideas, builds, and connections.", "Pending Review"),
            new SubmissionItem("UI/UX Design Jam", "Multimedia Society", "Talks & workshops", "07 DEC · 10:00", "LAB 3", "Hands-on interface sprint.", "Approved"),
            new SubmissionItem("AI Study Circle", "AI Student Society", "Talks & workshops", "22 DEC · 14:00", "LAB 2", "Weekly peer paper reading.", "Needs Edit")
    ));

    public record StatusUpdateRequest(String status) {}

    @GetMapping("/events")
    public List<CampusEvent> getAllEvents() {
        return events;
    }

    @GetMapping("/submissions")
    public List<SubmissionItem> getSubmissions() {
        return submissions;
    }

    @PostMapping("/submissions")
    public SubmissionItem createSubmission(@RequestBody SubmissionItem item) {
        item.setStatus("Pending Review");
        submissions.add(0, item);
        return item;
    }

    @PatchMapping("/submissions/{index}/status")
    public ResponseEntity<SubmissionItem> updateSubmissionStatus(
            @PathVariable int index,
            @RequestBody StatusUpdateRequest body) {
        if (index < 0 || index >= submissions.size()) {
            return ResponseEntity.notFound().build();
        }
        SubmissionItem item = submissions.get(index);
        item.setStatus(body.status());
        return ResponseEntity.ok(item);
    }

    @PostMapping("/submissions/{index}/publish")
    public ResponseEntity<CampusEvent> publishSubmission(@PathVariable int index) {
        if (index < 0 || index >= submissions.size()) {
            return ResponseEntity.notFound().build();
        }
        SubmissionItem sub = submissions.get(index);
        sub.setStatus("Published");

        String slug = sub.getTitle()
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
        if (slug.isEmpty()) {
            slug = "campus-event";
        }
        String uniqueId = slug + "-" + (events.size() + 1);

        String descriptionText = (sub.getDescription() != null && !sub.getDescription().isBlank())
                ? sub.getDescription()
                : "Published FCSIT student society event.";
        String categoryLabelText = (sub.getCategory() != null && !sub.getCategory().isBlank())
                ? sub.getCategory()
                : "Talks & workshops";

        CampusEvent published = new CampusEvent(
                uniqueId,
                sub.getTitle(),
                descriptionText,
                sub.getTitle(),
                "Hosted by " + sub.getOrganizer() + " at " + sub.getVenue() + ".",
                "FCSIT events",
                "society",
                "SOCIETY · 14 DEC",
                "2026-12-14",
                "MON · 14 DEC",
                "14",
                "DEC",
                "Monday, 14 December 2026",
                sub.getDateTime(),
                sub.getVenue(),
                "Universiti Malaya, Kuala Lumpur",
                sub.getOrganizer(),
                "Verified society event",
                categoryLabelText,
                descriptionText,
                List.of(
                        new AgendaItem("START", sub.getDateTime() + " · Session kick-off"),
                        new AgendaItem("VENUE", sub.getVenue() + " · Check-in & participation")
                )
        );

        events.add(published);
        return ResponseEntity.ok(published);
    }
}