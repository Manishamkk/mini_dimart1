package com.minidmart.repo;

import com.minidmart.model.*;
import org.springframework.data.jpa.repository.*;
import java.math.BigDecimal;
import java.util.*;

public interface OrderRepository extends JpaRepository<CustomerOrder, Long> {
	List<CustomerOrder> findByCustomerEmailOrderByCreatedAtDesc(String email);

	List<CustomerOrder> findAllByOrderByCreatedAtDesc();

	List<CustomerOrder> findByStatusOrderByCreatedAtDesc(OrderStatus status);

	List<CustomerOrder> findByFulfillmentOrderByCreatedAtDesc(String fulfillment);

	List<CustomerOrder> findByFulfillmentAndStatusOrderByCreatedAtDesc(String fulfillment, OrderStatus status);

	long countByStatus(OrderStatus s);

	long countByFulfillment(String fulfillment);

	long countByFulfillmentAndStatus(String fulfillment, OrderStatus status);

	@Query("select coalesce(sum(o.total), 0) from CustomerOrder o where o.status != 'CANCELLED'")
	BigDecimal calculateTotalRevenue();
}