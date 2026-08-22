package com.minidmart.repo;

import com.minidmart.model.ReturnExchangeRequest;
import com.minidmart.model.ReturnExchangeStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReturnExchangeRepository extends JpaRepository<ReturnExchangeRequest, Long> {
	List<ReturnExchangeRequest> findByUserEmailOrderByCreatedAtDesc(String email);

	List<ReturnExchangeRequest> findAllByOrderByCreatedAtDesc();

	List<ReturnExchangeRequest> findByStatusOrderByCreatedAtDesc(ReturnExchangeStatus status);

	long countByStatus(ReturnExchangeStatus status);

	boolean existsByOrderIdAndOrderItemId(Long orderId, Long orderItemId);
}
