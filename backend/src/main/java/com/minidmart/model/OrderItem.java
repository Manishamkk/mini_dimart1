package com.minidmart.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Getter
@Setter
@NoArgsConstructor
public class OrderItem {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(optional = false)
	@JsonIgnore
	private CustomerOrder order;

	@ManyToOne(optional = false)
	private Product product;

	private int quantity;

	@Column(precision = 10, scale = 2)
	private BigDecimal unitPrice;

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }
	public CustomerOrder getOrder() { return order; }
	public void setOrder(CustomerOrder order) { this.order = order; }
	public Product getProduct() { return product; }
	public void setProduct(Product product) { this.product = product; }
	public int getQuantity() { return quantity; }
	public void setQuantity(int quantity) { this.quantity = quantity; }
	public BigDecimal getUnitPrice() { return unitPrice; }
	public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }
}