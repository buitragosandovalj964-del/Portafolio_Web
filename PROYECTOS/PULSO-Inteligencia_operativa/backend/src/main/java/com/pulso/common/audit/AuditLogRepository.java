package com.pulso.common.audit;

import org.springframework.data.jpa.repository.JpaRepository;

/** Solo AuditService (mismo paquete) escribe en la tabla de auditoría. */
interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
}
