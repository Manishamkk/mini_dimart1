package com.minidmart.controller;

import com.minidmart.dto.ProfileDto;
import com.minidmart.dto.UserRoleUpdateDto;
import com.minidmart.model.AuditLog;
import com.minidmart.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/users")
    public List<ProfileDto> users() {
        return adminService.getAllUsers();
    }

    @PatchMapping("/users/{id}/role")
    public ProfileDto updateRole(@PathVariable Long id, @Valid @RequestBody UserRoleUpdateDto dto, Authentication authentication) {
        return adminService.updateUserRole(id, dto.role(), authentication);
    }

    @GetMapping("/audit-logs")
    public List<AuditLog> auditLogs() {
        return adminService.getAuditLogs();
    }
}
