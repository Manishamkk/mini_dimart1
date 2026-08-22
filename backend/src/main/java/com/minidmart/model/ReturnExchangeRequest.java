package com.minidmart.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "return_exchange_requests")
@Getter
@Setter
@NoArgsConstructor
public class ReturnExchangeRequest {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(optional = false)
	@JoinColumn(name = "order_id")
	@JsonIgnoreProperties({"items", "customer"})
	private CustomerOrder order;

	@ManyToOne(optional = false)
	@JoinColumn(name = "user_id")
	@JsonIgnoreProperties({"password"})
	private User user;

	@ManyToOne
	@JoinColumn(name = "order_item_id")
	private OrderItem orderItem;

	private String productName;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private ReturnExchangeType type = ReturnExchangeType.RETURN;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private ReturnExchangeStatus status = ReturnExchangeStatus.PENDING;

	@Column(nullable = false, length = 1000)
	private String reason;

	@Column(length = 1000)
	private String exchangeDetails;

	private int quantity = 1;

	@Column(precision = 10, scale = 2)
	private BigDecimal refundAmount;

	@Column(length = 1000)
	private String staffNotes;

	private String processedBy;

	private boolean restocked = false;

	private LocalDateTime createdAt = LocalDateTime.now();
	private LocalDateTime updatedAt = LocalDateTime.now();

	@PreUpdate
	public void onUpdate() {
		this.updatedAt = LocalDateTime.now();
	}

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }
	public CustomerOrder getOrder() { return order; }
	public void setOrder(CustomerOrder order) { this.order = order; }
	public User getUser() { return user; }
	public void setUser(User user) { this.user = user; }
	public OrderItem getOrderItem() { return orderItem; }
	public void setOrderItem(OrderItem orderItem) { this.orderItem = orderItem; }
	public String getProductName() { return productName; }
	public void setProductName(String productName) { this.productName = productName; }
	public ReturnExchangeType getType() { return type; }
	public void setType(ReturnExchangeType type) { this.type = type; }
	public ReturnExchangeStatus getStatus() { return status; }
	public void setStatus(ReturnExchangeStatus status) { this.status = status; }
	public String getReason() { return reason; }
	public void setReason(String reason) { this.reason = reason; }
	public String getExchangeDetails() { return exchangeDetails; }
	public void setExchangeDetails(String exchangeDetails) { this.exchangeDetails = exchangeDetails; }
	public int getQuantity() { return quantity; }
	public void setQuantity(int quantity) { this.quantity = quantity; }
	public BigDecimal getRefundAmount() { return refundAmount; }
	public void setRefundAmount(BigDecimal refundAmount) { this.refundAmount = refundAmount; }
	public String getStaffNotes() { return staffNotes; }
	public void setStaffNotes(String staffNotes) { this.staffNotes = staffNotes; }
	public String getProcessedBy() { return processedBy; }
	public void setProcessedBy(String processedBy) { this.processedBy = processedBy; }
	public boolean isRestocked() { return restocked; }
	public void setRestocked(boolean restocked) { this.restocked = restocked; }
	public LocalDateTime getCreatedAt() { return createdAt; }
	public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
	public LocalDateTime getUpdatedAt() { return updatedAt; }
	public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
