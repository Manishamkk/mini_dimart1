package com.minidmart.service;

import com.minidmart.model.AuditLog;
import java.util.List;

public interface AuditLogService {
    void log(String action, String entityName, String entityId, String performedBy, String details);
    List<AuditLog> getRecentLogs();
    List<AuditLog> getAllLogs();
}
