package com.minidmart.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "audit_logs")
@Getter
@Setter
@NoArgsConstructor
public class AuditLog {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false)
	private String action;

	private String entityName;
	private String entityId;
	private String performedBy;

	@Column(length = 2000)
	private String details;

	private LocalDateTime timestamp = LocalDateTime.now();

	public AuditLog(String action, String entityName, String entityId, String performedBy, String details) {
		this.action = action;
		this.entityName = entityName;
		this.entityId = entityId;
		this.performedBy = performedBy;
		this.details = details;
		this.timestamp = LocalDateTime.now();
	}

	public Long getId() { return id; }
	public void setId(Long id) { this.id = id; }
	public String getAction() { return action; }
	public void setAction(String action) { this.action = action; }
	public String getEntityName() { return entityName; }
	public void setEntityName(String entityName) { this.entityName = entityName; }
	public String getEntityId() { return entityId; }
	public void setEntityId(String entityId) { this.entityId = entityId; }
	public String getPerformedBy() { return performedBy; }
	public void setPerformedBy(String performedBy) { this.performedBy = performedBy; }
	public String getDetails() { return details; }
	public void setDetails(String details) { this.details = details; }
	public LocalDateTime getTimestamp() { return timestamp; }
	public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
}
