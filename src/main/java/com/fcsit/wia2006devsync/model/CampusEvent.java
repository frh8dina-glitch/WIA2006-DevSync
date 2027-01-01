package com.fcsit.wia2006devsync.model;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "campus_events")
public class CampusEvent {

    @Id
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

    @Column(length = 2000)
    private String description;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "campus_event_agenda", joinColumns = @JoinColumn(name = "event_id"))
    private List<AgendaItem> agenda = new ArrayList<>();

    @Embeddable
    public static class AgendaItem {
        @Column(name = "agenda_time")
        private String time;

        @Column(name = "agenda_item")
        private String item;

        public AgendaItem() {}

        public AgendaItem(String time, String item) {
            this.time = time;
            this.item = item;
        }

        public String getTime() { return time; }
        public void setTime(String time) { this.time = time; }
        public String getItem() { return item; }
        public void setItem(String item) { this.item = item; }
    }

    public CampusEvent() {}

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
        this.agenda = agenda != null ? new ArrayList<>(agenda) : new ArrayList<>();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getTagline() { return tagline; }
    public void setTagline(String tagline) { this.title = title; this.tagline = tagline; }
    public String getBannerTitle() { return bannerTitle; }
    public void setBannerTitle(String bannerTitle) { this.bannerTitle = bannerTitle; }
    public String getBannerSub() { return bannerSub; }
    public void setBannerSub(String bannerSub) { this.bannerSub = bannerSub; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getFeedType() { return feedType; }
    public void setFeedType(String feedType) { this.feedType = feedType; }
    public String getFeedLabel() { return feedLabel; }
    public void setFeedLabel(String feedLabel) { this.feedLabel = feedLabel; }
    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
    public String getDisplayDate() { return displayDate; }
    public void setDisplayDate(String displayDate) { this.displayDate = displayDate; }
    public String getBadgeDay() { return badgeDay; }
    public void setBadgeDay(String badgeDay) { this.badgeDay = badgeDay; }
    public String getBadgeMonth() { return badgeMonth; }
    public void setBadgeMonth(String badgeMonth) { this.badgeMonth = badgeMonth; }
    public String getFullDate() { return fullDate; }
    public void setFullDate(String fullDate) { this.fullDate = fullDate; }
    public String getTime() { return time; }
    public void setTime(String time) { this.time = time; }
    public String getVenue() { return venue; }
    public void setVenue(String venue) { this.venue = venue; }
    public String getVenueSub() { return venueSub; }
    public void setVenueSub(String venueSub) { this.venueSub = venueSub; }
    public String getOrganizer() { return organizer; }
    public void setOrganizer(String organizer) { this.organizer = organizer; }
    public String getOrganizerSub() { return organizerSub; }
    public void setOrganizerSub(String organizerSub) { this.organizerSub = organizerSub; }
    public String getCategoryLabel() { return categoryLabel; }
    public void setCategoryLabel(String categoryLabel) { this.categoryLabel = categoryLabel; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public List<AgendaItem> getAgenda() { return agenda; }
    public void setAgenda(List<AgendaItem> agenda) { this.agenda = agenda; }
}