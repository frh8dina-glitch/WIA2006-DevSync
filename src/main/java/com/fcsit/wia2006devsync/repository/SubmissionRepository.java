package com.fcsit.wia2006devsync.repository;

import com.fcsit.wia2006devsync.model.SubmissionItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SubmissionRepository extends JpaRepository<SubmissionItem, Long> {
    List<SubmissionItem> findAllByOrderByCreatedAtDescIdDesc();
    List<SubmissionItem> findByStatusIgnoreCaseOrderByCreatedAtDescIdDesc(String status);
}