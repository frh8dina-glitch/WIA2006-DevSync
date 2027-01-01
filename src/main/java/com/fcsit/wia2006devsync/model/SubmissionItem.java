package com.fcsit.wia2006devsync.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "submissions")
public class SubmissionItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String organizer;
    private String category;
    private String dateTime;
    private String venue;

    @Column(length = 2000)
    private String description;

    private String status;

    @Column(length = 1000)
    private String adminNote;

    private Long submittedAt;
    private Long needsEditMarkedAt;
    private LocalDateTime createdAt;

    public SubmissionItem() {}

    public SubmissionItem(String title, String organizer, String category, String dateTime, String venue, String description, String status) {
        this.title = title;
        this.organizer = organizer;
        this.category = category;
        this.dateTime = dateTime;
        this.venue = venue;
        this.description = description;
        this.status = status;
        this.createdAt = LocalDateTime.now();
        this.submittedAt = System.currentTimeMillis();
        if ("Needs Edit".equalsIgnoreCase(status)) {
            this.needsEditMarkedAt = this.submittedAt;
        }
    }

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
        if (this.submittedAt == null) {
            this.submittedAt = System.currentTimeMillis();
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getOrganizer() { return organizer; }
    public void setOrganizer(String organizer) { this.organizer = organizer; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getDateTime() { return dateTime; }
    public void setDateTime(String dateTime) { this.dateTime = dateTime; }
    public String getVenue() { return venue; }
    public void setVenue(String venue) { this.venue = venue; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getAdminNote() { return adminNote; }
    public void setAdminNote(String adminNote) { this.adminNote = adminNote; }
    public Long getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(Long submittedAt) { this.submittedAt = submittedAt; }
    public Long getNeedsEditMarkedAt() { return needsEditMarkedAt; }
    public void setNeedsEditMarkedAt(Long needsEditMarkedAt) { this.needsEditMarkedAt = needsEditMarkedAt; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}