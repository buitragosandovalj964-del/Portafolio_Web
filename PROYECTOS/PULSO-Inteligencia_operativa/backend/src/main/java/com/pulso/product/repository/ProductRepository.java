package com.pulso.product.repository;

import com.pulso.product.entity.Product;
import jakarta.persistence.LockModeType;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

    Optional<Product> findByIdAndBusinessId(Long id, Long businessId);

    boolean existsByBusinessIdAndSkuIgnoreCase(Long businessId, String sku);

    boolean existsByBusinessIdAndSkuIgnoreCaseAndIdNot(Long businessId, String sku, Long id);

    boolean existsByBusinessIdAndBarcode(Long businessId, String barcode);

    boolean existsByBusinessIdAndBarcodeAndIdNot(Long businessId, String barcode, Long id);

    boolean existsByBusinessIdAndCategoryId(Long businessId, Long categoryId);

    /**
     * Bloqueo pesimista (SELECT ... FOR UPDATE) ordenado por id.
     * Dos ventas simultáneas del mismo producto se ponen "en fila": la segunda espera a que la primera
     * termine y ve el stock ya descontado. Ordenar por id evita bloqueos cruzados (deadlocks).
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Product p where p.businessId = :businessId and p.id in :ids order by p.id")
    List<Product> findAllForUpdate(@Param("businessId") Long businessId, @Param("ids") Collection<Long> ids);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Product p where p.businessId = :businessId and p.id = :id")
    Optional<Product> findOneForUpdate(@Param("businessId") Long businessId, @Param("id") Long id);

    @Query("select p from Product p where p.businessId = :businessId and p.active = true and p.stock <= p.minStock "
            + "order by (p.stock - p.minStock) asc, p.name asc")
    List<Product> findLowStock(@Param("businessId") Long businessId, Pageable limite);

    List<Product> findByBusinessIdAndActiveTrueAndStockLessThanOrderByStockAscNameAsc(
            Long businessId, int stockMaximoExclusivo, Pageable limite);

    @Query("select count(p) from Product p where p.businessId = :businessId and p.active = true and p.stock <= p.minStock")
    long countLowStock(@Param("businessId") Long businessId);
}
