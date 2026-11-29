package com.pulso.customer.entity;

import com.pulso.common.entity.AuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Cliente. Solo guardamos lo mínimo necesario (principio de minimización de datos personales). */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "customer")
public class Customer extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "business_id", nullable = false, updatable = false)
    private Long businessId;

    @Column(nullable = false)
    private String name;

    private String phone;

    private String email;

    private String document;

    @Column(nullable = false)
    private boolean active = true;
}
