package com.minidmart.controller;

import com.minidmart.dto.ReturnRequestDto;
import com.minidmart.model.ReturnExchangeRequest;
import com.minidmart.service.ReturnExchangeService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/returns")
public class ReturnExchangeController {

    private final ReturnExchangeService returnExchangeService;

    public ReturnExchangeController(ReturnExchangeService returnExchangeService) {
        this.returnExchangeService = returnExchangeService;
    }

    @PostMapping
    public ReturnExchangeRequest requestReturnExchange(@Valid @RequestBody ReturnRequestDto dto, Authentication authentication) {
        return returnExchangeService.requestReturnExchange(dto, authentication);
    }

    @GetMapping("/my")
    public List<ReturnExchangeRequest> getMyRequests(Authentication authentication) {
        return returnExchangeService.getMyRequests(authentication);
    }
}
