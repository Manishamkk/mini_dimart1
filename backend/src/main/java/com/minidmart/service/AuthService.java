package com.minidmart.service;

import com.minidmart.controller.AuthController.AuthResponse;
import com.minidmart.controller.AuthController.Credentials;
import com.minidmart.controller.AuthController.Register;
import com.minidmart.dto.ChangePasswordRequest;
import com.minidmart.dto.ProfileDto;
import com.minidmart.dto.UpdateProfileRequest;
import com.minidmart.model.User;

public interface AuthService {
    AuthResponse register(Register r);
    AuthResponse login(Credentials r);
    ProfileDto getProfile(String email);
    ProfileDto updateProfile(String email, UpdateProfileRequest request);
    void changePassword(String email, ChangePasswordRequest request);
    User getUserById(Long id);
    void deleteUser(Long id);
}
