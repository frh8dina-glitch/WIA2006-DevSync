package com.fcsit.wia2006devsync.service;

import com.fcsit.wia2006devsync.model.CampusEvent;
import com.fcsit.wia2006devsync.model.CampusEvent.AgendaItem;
import com.fcsit.wia2006devsync.model.SubmissionItem;
import com.fcsit.wia2006devsync.repository.CampusEventRepository;
import com.fcsit.wia2006devsync.repository.SubmissionRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.Month;
import java.time.format.TextStyle;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class DevSyncService {

    private final CampusEventRepository eventRepo;
    private final SubmissionRepository submissionRepo;

    public DevSyncService(CampusEventRepository eventRepo, SubmissionRepository submissionRepo) {
        this.eventRepo = eventRepo;
        this.submissionRepo = submissionRepo;
    }

    // --- EVENTS ---

    public List<CampusEvent> getEvents(String search, String category, String feedType) {
        if ((search == null || search.isBlank()) &&
                (category == null || category.isBlank()) &&
                (feedType == null || feedType.isBlank())) {
            return eventRepo.findAll();
        }
        return eventRepo.searchAndFilter(search, category, feedType);
    }

    public Optional<CampusEvent> getEventById(String id) {
        return eventRepo.findById(id);
    }

    public boolean deleteEvent(String id) {
        if (!eventRepo.existsById(id)) return false;
        eventRepo.deleteById(id);
        return true;
    }

    // --- SUBMISSIONS ---

    public List<SubmissionItem> getSubmissions(String status) {
        if (status != null && !status.isBlank()) {
            return submissionRepo.findByStatusIgnoreCaseOrderByCreatedAtDescIdDesc(status.trim());
        }
        return submissionRepo.findAllByOrderByCreatedAtDescIdDesc();
    }

    public SubmissionItem createSubmission(SubmissionItem item) {
        item.setId(null);
        item.setStatus("Pending Review");
        item.setSubmittedAt(System.currentTimeMillis());
        item.setNeedsEditMarkedAt(null);
        item.setAdminNote("");
        return submissionRepo.save(item);
    }

    // Matches student edit: PATCH /api/submissions/{index}
    public Optional<SubmissionItem> editSubmissionByIndex(int index, SubmissionItem updated) {
        List<SubmissionItem> currentList = getSubmissions(null);
        if (index < 0 || index >= currentList.size()) return Optional.empty();

        SubmissionItem existing = currentList.get(index);
        if (updated.getTitle() != null) existing.setTitle(updated.getTitle());
        if (updated.getCategory() != null) existing.setCategory(updated.getCategory());
        if (updated.getDateTime() != null) existing.setDateTime(updated.getDateTime());
        if (updated.getVenue() != null) existing.setVenue(updated.getVenue());
        if (updated.getOrganizer() != null) existing.setOrganizer(updated.getOrganizer());
        if (updated.getDescription() != null) existing.setDescription(updated.getDescription());

        existing.setStatus("Pending Review");
        existing.setNeedsEditMarkedAt(null);
        existing.setAdminNote("");
        return Optional.of(submissionRepo.save(existing));
    }

    // Matches student delete: DELETE /api/submissions/{index}
    public boolean deleteSubmissionByIndex(int index) {
        List<SubmissionItem> currentList = getSubmissions(null);
        if (index < 0 || index >= currentList.size()) return false;
        submissionRepo.deleteById(currentList.get(index).getId());
        return true;
    }

    // Matches admin status + reason + 3-day timer: PATCH /api/submissions/{index}/status
    public Optional<SubmissionItem> updateStatusByIndex(int index, String newStatus, String note, Long needsEditMarkedAt) {
        List<SubmissionItem> currentList = getSubmissions(null);
        if (index < 0 || index >= currentList.size()) return Optional.empty();
        return Optional.of(applyStatusUpdate(currentList.get(index), newStatus, note, needsEditMarkedAt));
    }

    public Optional<SubmissionItem> updateStatusById(Long id, String newStatus, String note, Long needsEditMarkedAt) {
        return submissionRepo.findById(id)
                .map(item -> applyStatusUpdate(item, newStatus, note, needsEditMarkedAt));
    }

    private SubmissionItem applyStatusUpdate(SubmissionItem item, String newStatus, String note, Long needsEditMarkedAt) {
        item.setStatus(newStatus);
        if (note != null) {
            item.setAdminNote(note);
        }
        if ("Needs Edit".equalsIgnoreCase(newStatus)) {
            item.setNeedsEditMarkedAt(needsEditMarkedAt != null ? needsEditMarkedAt : System.currentTimeMillis());
        } else {
            item.setNeedsEditMarkedAt(null);
        }
        return submissionRepo.save(item);
    }

    public boolean deleteSubmissionById(Long id) {
        if (!submissionRepo.existsById(id)) return false;
        submissionRepo.deleteById(id);
        return true;
    }

    public Optional<CampusEvent> publishByIndex(int index) {
        List<SubmissionItem> currentList = getSubmissions(null);
        if (index < 0 || index >= currentList.size()) return Optional.empty();
        return Optional.of(publishSubmissionItem(currentList.get(index)));
    }

    public Optional<CampusEvent> publishById(Long id) {
        return submissionRepo.findById(id).map(this::publishSubmissionItem);
    }

    private CampusEvent publishSubmissionItem(SubmissionItem sub) {
        sub.setStatus("Published");
        submissionRepo.save(sub);

        String slug = (sub.getTitle() == null ? "" : sub.getTitle())
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
        if (slug.isEmpty()) slug = "campus-event";
        String uniqueId = slug + "-" + (System.currentTimeMillis() % 100000);

        String descriptionText = (sub.getDescription() != null && !sub.getDescription().isBlank())
                ? sub.getDescription()
                : "Published FCSIT student society event.";
        String categoryLabelText = (sub.getCategory() != null && !sub.getCategory().isBlank())
                ? sub.getCategory()
                : "Talks & workshops";

        LocalDate parsedDate = parseSubmissionDate(sub.getDateTime());
        String dayNum = String.format("%02d", parsedDate.getDayOfMonth());
        String monthShort = parsedDate.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH).toUpperCase(Locale.ROOT);
        String dowShort = parsedDate.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH).toUpperCase(Locale.ROOT);
        String fullDateStr = parsedDate.getDayOfWeek().getDisplayName(TextStyle.FULL, Locale.ENGLISH) + ", "
                + parsedDate.getDayOfMonth() + " "
                + parsedDate.getMonth().getDisplayName(TextStyle.FULL, Locale.ENGLISH) + " "
                + parsedDate.getYear();

        CampusEvent published = new CampusEvent(
                uniqueId,
                sub.getTitle(),
                descriptionText,
                sub.getTitle(),
                "Hosted by " + sub.getOrganizer() + " at " + sub.getVenue() + ".",
                "FCSIT events",
                "society",
                "SOCIETY · " + dayNum + " " + monthShort,
                parsedDate.toString(),
                dowShort + " · " + dayNum + " " + monthShort,
                dayNum,
                monthShort,
                fullDateStr,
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

        return eventRepo.save(published);
    }

    private LocalDate parseSubmissionDate(String rawDateTime) {
        if (rawDateTime == null || rawDateTime.isBlank()) return LocalDate.now();

        // 1. Matches "14 Dec 2026 · 09:00 AM..." from frontend mini-calendar
        Matcher dayMonthYear = Pattern.compile("(\\d{1,2})\\s+([A-Za-z]{3})\\s+(\\d{4})").matcher(rawDateTime);
        if (dayMonthYear.find()) {
            int day = Integer.parseInt(dayMonthYear.group(1));
            String mon = dayMonthYear.group(2).toUpperCase(Locale.ROOT);
            int year = Integer.parseInt(dayMonthYear.group(3));
            for (Month m : Month.values()) {
                if (m.name().startsWith(mon)) {
                    return LocalDate.of(year, m, Math.min(day, m.maxLength()));
                }
            }
        }

        // 2. Matches ISO "2026-12-22"
        Matcher iso = Pattern.compile("(\\d{4})-(\\d{2})-(\\d{2})").matcher(rawDateTime);
        if (iso.find()) {
            return LocalDate.of(
                    Integer.parseInt(iso.group(1)),
                    Integer.parseInt(iso.group(2)),
                    Integer.parseInt(iso.group(3))
            );
        }

        // 3. Matches seeded "22 DEC · 14:00"
        Matcher dayMonth = Pattern.compile("(\\d{1,2})\\s+([A-Za-z]{3})").matcher(rawDateTime);
        if (dayMonth.find()) {
            int day = Integer.parseInt(dayMonth.group(1));
            String mon = dayMonth.group(2).toUpperCase(Locale.ROOT);
            for (Month m : Month.values()) {
                if (m.name().startsWith(mon)) {
                    int inferredYear = "DEC".equals(mon) ? 2026 : LocalDate.now().getYear();
                    return LocalDate.of(inferredYear, m, Math.min(day, m.maxLength()));
                }
            }
        }
        return LocalDate.now();
    }
}
