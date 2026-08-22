package com.minidmart.service.impl;

import com.minidmart.controller.AuthController.AuthResponse;
import com.minidmart.controller.AuthController.Credentials;
import com.minidmart.controller.AuthController.Register;
import com.minidmart.dto.ChangePasswordRequest;
import com.minidmart.dto.ProfileDto;
import com.minidmart.dto.UpdateProfileRequest;
import com.minidmart.model.Role;
import com.minidmart.model.User;
import com.minidmart.repo.UserRepository;
import com.minidmart.security.JwtService;
import com.minidmart.service.AuditLogService;
import com.minidmart.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import jakarta.validation.Valid;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {
    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuditLogService auditLogService;

    @Override
    @Transactional
    public AuthResponse register(@Valid Register r) {
        if (userRepository.findByEmail(r.email().trim().toLowerCase()).isPresent()) {
            throw new IllegalArgumentException("Email already registered");
        }
        User user = new User(
                r.name().trim(),
                r.email().trim().toLowerCase(),
                passwordEncoder.encode(r.password()),
                Role.CUSTOMER
        );
        user = userRepository.save(user);
        auditLogService.log("USER_REGISTER", "User", user.getId().toString(), user.getEmail(), "Customer account registered: " + user.getName());
        return out(user);
    }

    @Override
    public AuthResponse login(@Valid Credentials c) {
        User user = userRepository.findByEmail(c.email().trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));
        if (!passwordEncoder.matches(c.password(), user.getPassword())) {
            throw new IllegalArgumentException("Invalid email or password");
        }
        auditLogService.log("USER_LOGIN", "User", user.getId().toString(), user.getEmail(), "User logged in with role: " + user.getRole());
        return out(user);
    }

    @Override
    public ProfileDto getProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return toDto(user);
    }

    @Override
    @Transactional
    public ProfileDto updateProfile(String email, UpdateProfileRequest req) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        user.setName(req.name().trim());
        user.setPhone(req.phone() != null ? req.phone().trim() : null);
        user.setAddress(req.address() != null ? req.address().trim() : null);
        user = userRepository.save(user);
        auditLogService.log("PROFILE_UPDATE", "User", user.getId().toString(), user.getEmail(), "Profile updated: " + user.getName());
        return toDto(user);
    }

    @Override
    @Transactional
    public void changePassword(String email, ChangePasswordRequest req) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        if (!passwordEncoder.matches(req.currentPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Current password does not match");
        }
        user.setPassword(passwordEncoder.encode(req.newPassword()));
        userRepository.save(user);
        auditLogService.log("PASSWORD_CHANGE", "User", user.getId().toString(), user.getEmail(), "User password updated successfully");
    }

    @Override
    public User getUserById(Long id) {
        return userRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("User not found with id: " + id));
    }

    @Override
    @Transactional
    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }

    private AuthResponse out(User u) {
        return new AuthResponse(
                jwtService.create(u.getEmail(), u.getRole().name()),
                u.getName(),
                u.getEmail(),
                u.getRole().name(),
                u.getPhone(),
                u.getAddress()
        );
    }

    private ProfileDto toDto(User u) {
        return new ProfileDto(
                u.getId(),
                u.getName(),
                u.getEmail(),
                u.getPhone(),
                u.getAddress(),
                u.getRole(),
                u.getCreatedAt()
        );
    }
}
