package com.fcsit.wia2006devsync.controller;

import com.fcsit.wia2006devsync.model.CampusEvent;
import com.fcsit.wia2006devsync.model.SubmissionItem;
import com.fcsit.wia2006devsync.service.DevSyncService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class DevSyncController {

    private final DevSyncService devSyncService;

    public DevSyncController(DevSyncService devSyncService) {
        this.devSyncService = devSyncService;
    }

    public static class StatusUpdateRequest {
        private String status;
        private Long needsEditMarkedAt;
        private String adminNote;
        private String reason;

        public StatusUpdateRequest() {}

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public Long getNeedsEditMarkedAt() { return needsEditMarkedAt; }
        public void setNeedsEditMarkedAt(Long needsEditMarkedAt) { this.needsEditMarkedAt = needsEditMarkedAt; }
        public String getAdminNote() { return adminNote; }
        public void setAdminNote(String adminNote) { this.adminNote = adminNote; }
        public String getReason() { return reason; }
        public void setReason(String reason) { this.reason = reason; }

        public String resolvedNote() {
            if (adminNote != null && !adminNote.isBlank()) return adminNote;
            return reason != null ? reason : "";
        }
    }

    @GetMapping("/events")
    public List<CampusEvent> getAllEvents(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String feedType) {
        return devSyncService.getEvents(search, category, feedType);
    }

    @GetMapping("/events/{id}")
    public ResponseEntity<CampusEvent> getEventById(@PathVariable String id) {
        return devSyncService.getEventById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/events/{id}")
    public ResponseEntity<Object> deleteEvent(@PathVariable String id) {
        if (!devSyncService.deleteEvent(id)) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(Map.of("message", "Event deleted", "id", id));
    }

    @GetMapping("/submissions")
    public List<SubmissionItem> getSubmissions(@RequestParam(required = false) String status) {
        return devSyncService.getSubmissions(status);
    }

    @PostMapping("/submissions")
    public ResponseEntity<Object> createSubmission(@RequestBody SubmissionItem item) {
        if (item.getTitle() == null || item.getTitle().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Event title is required."));
        }
        return ResponseEntity.ok(devSyncService.createSubmission(item));
    }

    @PatchMapping("/submissions/{index}")
    public ResponseEntity<SubmissionItem> editSubmission(
            @PathVariable int index,
            @RequestBody SubmissionItem updated) {
        return devSyncService.editSubmissionByIndex(index, updated)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/submissions/{index}")
    public ResponseEntity<Object> deleteSubmission(@PathVariable int index) {
        if (!devSyncService.deleteSubmissionByIndex(index)) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(Map.of("message", "Submission deleted", "index", index));
    }

    @PatchMapping("/submissions/{index}/status")
    public ResponseEntity<SubmissionItem> updateSubmissionStatus(
            @PathVariable int index,
            @RequestBody StatusUpdateRequest body) {
        return devSyncService.updateStatusByIndex(
                        index, body.getStatus(), body.resolvedNote(), body.getNeedsEditMarkedAt())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/submissions/{index}/publish")
    public ResponseEntity<CampusEvent> publishSubmission(@PathVariable int index) {
        return devSyncService.publishByIndex(index)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/submissions/id/{id}/status")
    public ResponseEntity<SubmissionItem> updateSubmissionStatusById(
            @PathVariable Long id,
            @RequestBody StatusUpdateRequest body) {
        return devSyncService.updateStatusById(
                        id, body.getStatus(), body.resolvedNote(), body.getNeedsEditMarkedAt())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/submissions/id/{id}/publish")
    public ResponseEntity<CampusEvent> publishSubmissionById(@PathVariable Long id) {
        return devSyncService.publishById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/submissions/id/{id}")
    public ResponseEntity<Object> deleteSubmissionById(@PathVariable Long id) {
        if (!devSyncService.deleteSubmissionById(id)) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(Map.of("message", "Submission deleted", "id", String.valueOf(id)));
    }
}