package com.minidmart.service.impl;

import com.minidmart.dto.ProfileDto;
import com.minidmart.model.AuditLog;
import com.minidmart.model.Role;
import com.minidmart.model.User;
import com.minidmart.repo.AuditLogRepository;
import com.minidmart.repo.UserRepository;
import com.minidmart.service.AdminService;
import com.minidmart.service.AuditLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepository;
    private final AuditLogRepository auditLogRepository;
    private final AuditLogService auditLogService;

    @Override
    public List<ProfileDto> getAllUsers() {
        return userRepository.findAll().stream()
                .map(u -> new ProfileDto(
                        u.getId(),
                        u.getName(),
                        u.getEmail(),
                        u.getPhone(),
                        u.getAddress(),
                        u.getRole(),
                        u.getCreatedAt()
                ))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ProfileDto updateUserRole(Long userId, Role newRole, Authentication authentication) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + userId));

        Role oldRole = user.getRole();
        user.setRole(newRole);
        user = userRepository.save(user);

        auditLogService.log(
                "USER_ROLE_CHANGE",
                "User",
                user.getId().toString(),
                authentication.getName(),
                "Role for " + user.getEmail() + " changed from " + oldRole + " to " + newRole
        );

        return new ProfileDto(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getAddress(),
                user.getRole(),
                user.getCreatedAt()
        );
    }

    @Override
    public List<AuditLog> getAuditLogs() {
        return auditLogRepository.findTop50ByOrderByTimestampDesc();
    }
}
