package com.minidmart.service.impl;

import com.minidmart.model.AuditLog;
import com.minidmart.repo.AuditLogRepository;
import com.minidmart.service.AuditLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AuditLogServiceImpl implements AuditLogService {

    private final AuditLogRepository auditLogRepository;

    @Override
    @Transactional
    public void log(String action, String entityName, String entityId, String performedBy, String details) {
        try {
            AuditLog entry = new AuditLog(action, entityName, entityId, performedBy, details);
            auditLogRepository.save(entry);
        } catch (Exception ignored) {
        }
    }

    @Override
    public List<AuditLog> getRecentLogs() {
        return auditLogRepository.findTop50ByOrderByTimestampDesc();
    }

    @Override
    public List<AuditLog> getAllLogs() {
        return auditLogRepository.findAllByOrderByTimestampDesc();
    }
}
