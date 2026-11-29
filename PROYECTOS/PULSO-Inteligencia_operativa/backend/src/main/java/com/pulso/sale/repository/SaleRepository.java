package com.pulso.sale.repository;

import com.pulso.sale.entity.Sale;
import jakarta.persistence.LockModeType;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SaleRepository extends JpaRepository<Sale, Long>, JpaSpecificationExecutor<Sale> {

    Optional<Sale> findByIdAndBusinessId(Long id, Long businessId);

    /** Bloquea la venta mientras se anula, para que dos personas no la anulen a la vez (doble devolución de stock). */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from Sale s where s.id = :id and s.businessId = :businessId")
    Optional<Sale> findOneForUpdate(@Param("id") Long id, @Param("businessId") Long businessId);

    /** Totales de compras por cliente (solo ventas completadas). */
    @Query("select s.customerId as customerId, sum(s.total) as totalPurchased, count(s) as purchaseCount, "
            + "max(s.createdAt) as lastPurchaseAt from Sale s "
            + "where s.businessId = :businessId and s.status = com.pulso.sale.entity.SaleStatus.COMPLETED "
            + "and s.customerId in :customerIds group by s.customerId")
    List<CustomerPurchaseStats> estadisticasPorCliente(@Param("businessId") Long businessId,
                                                       @Param("customerIds") Collection<Long> customerIds);

    interface CustomerPurchaseStats {
        Long getCustomerId();

        BigDecimal getTotalPurchased();

        Long getPurchaseCount();

        Instant getLastPurchaseAt();
    }
}
