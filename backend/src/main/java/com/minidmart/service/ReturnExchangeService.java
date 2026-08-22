package com.minidmart.service;

import com.minidmart.dto.ReturnRequestDto;
import com.minidmart.dto.ReturnStatusUpdateDto;
import com.minidmart.model.ReturnExchangeRequest;
import org.springframework.security.core.Authentication;
import java.util.List;

public interface ReturnExchangeService {
    ReturnExchangeRequest requestReturnExchange(ReturnRequestDto dto, Authentication authentication);
    List<ReturnExchangeRequest> getMyRequests(Authentication authentication);
    List<ReturnExchangeRequest> getAllRequests();
    ReturnExchangeRequest updateRequestStatus(Long id, ReturnStatusUpdateDto dto, Authentication authentication);
}
