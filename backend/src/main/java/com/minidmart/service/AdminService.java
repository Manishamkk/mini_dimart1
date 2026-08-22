package com.minidmart.service;

import com.minidmart.dto.ProfileDto;
import com.minidmart.model.AuditLog;
import com.minidmart.model.Role;
import org.springframework.security.core.Authentication;
import java.util.List;

public interface AdminService {
    List<ProfileDto> getAllUsers();
    ProfileDto updateUserRole(Long userId, Role newRole, Authentication authentication);
    List<AuditLog> getAuditLogs();
}
