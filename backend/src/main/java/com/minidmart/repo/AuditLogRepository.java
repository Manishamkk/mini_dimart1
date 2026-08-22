package com.minidmart.repo;

import com.minidmart.model.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
	List<AuditLog> findTop50ByOrderByTimestampDesc();
	List<AuditLog> findAllByOrderByTimestampDesc();
}
