package com.fcsit.wia2006devsync.model;

public class SubmissionItem {
    private String title;
    private String organizer;
    private String category;
    private String dateTime;
    private String venue;
    private String description;
    private String status;

    public SubmissionItem() {}

    public SubmissionItem(String title, String organizer, String category, String dateTime, String venue, String description, String status) {
        this.title = title;
        this.organizer = organizer;
        this.category = category;
        this.dateTime = dateTime;
        this.venue = venue;
        this.description = description;
        this.status = status;
    }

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
}