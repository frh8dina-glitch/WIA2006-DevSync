package com.fcsit.wia2006devsync.model;

import java.util.List;

public class CampusEvent {
    private String id;
    private String title;
    private String tagline;
    private String bannerTitle;
    private String bannerSub;
    private String category;
    private String feedType;
    private String feedLabel;
    private String date;
    private String displayDate;
    private String badgeDay;
    private String badgeMonth;
    private String fullDate;
    private String time;
    private String venue;
    private String venueSub;
    private String organizer;
    private String organizerSub;
    private String categoryLabel;
    private String description;
    private List<AgendaItem> agenda;

    public record AgendaItem(String time, String item) {}

    public CampusEvent(
            String id, String title, String tagline, String bannerTitle, String bannerSub,
            String category, String feedType, String feedLabel, String date, String displayDate,
            String badgeDay, String badgeMonth, String fullDate, String time, String venue,
            String venueSub, String organizer, String organizerSub, String categoryLabel,
            String description, List<AgendaItem> agenda) {
        this.id = id;
        this.title = title;
        this.tagline = tagline;
        this.bannerTitle = bannerTitle;
        this.bannerSub = bannerSub;
        this.category = category;
        this.feedType = feedType;
        this.feedLabel = feedLabel;
        this.date = date;
        this.displayDate = displayDate;
        this.badgeDay = badgeDay;
        this.badgeMonth = badgeMonth;
        this.fullDate = fullDate;
        this.time = time;
        this.venue = venue;
        this.venueSub = venueSub;
        this.organizer = organizer;
        this.organizerSub = organizerSub;
        this.categoryLabel = categoryLabel;
        this.description = description;
        this.agenda = agenda;
    }

    public String getId() { return id; }
    public String getTitle() { return title; }
    public String getTagline() { return tagline; }
    public String getBannerTitle() { return bannerTitle; }
    public String getBannerSub() { return bannerSub; }
    public String getCategory() { return category; }
    public String getFeedType() { return feedType; }
    public String getFeedLabel() { return feedLabel; }
    public String getDate() { return date; }
    public String getDisplayDate() { return displayDate; }
    public String getBadgeDay() { return badgeDay; }
    public String getBadgeMonth() { return badgeMonth; }
    public String getFullDate() { return fullDate; }
    public String getTime() { return time; }
    public String getVenue() { return venue; }
    public String getVenueSub() { return venueSub; }
    public String getOrganizer() { return organizer; }
    public String getOrganizerSub() { return organizerSub; }
    public String getCategoryLabel() { return categoryLabel; }
    public String getDescription() { return description; }
    public List<AgendaItem> getAgenda() { return agenda; }
}