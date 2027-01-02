package com.fcsit.wia2006devsync.repository;

import com.fcsit.wia2006devsync.model.CampusEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CampusEventRepository extends JpaRepository<CampusEvent, String> {

    @Query("""
        SELECT e FROM CampusEvent e
        WHERE (:keyword IS NULL OR :keyword = ''
               OR LOWER(e.title) LIKE LOWER(CONCAT('%', :keyword, '%'))
               OR LOWER(e.description) LIKE LOWER(CONCAT('%', :keyword, '%'))
               OR LOWER(e.organizer) LIKE LOWER(CONCAT('%', :keyword, '%'))
               OR LOWER(e.venue) LIKE LOWER(CONCAT('%', :keyword, '%')))
          AND (:category IS NULL OR :category = '' OR LOWER(e.category) = LOWER(:category) OR LOWER(e.categoryLabel) = LOWER(:category))
          AND (:feedType IS NULL OR :feedType = '' OR LOWER(e.feedType) = LOWER(:feedType))
        ORDER BY e.date ASC
    """)
    List<CampusEvent> searchAndFilter(
            @Param("keyword") String keyword,
            @Param("category") String category,
            @Param("feedType") String feedType
    );
}