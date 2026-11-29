package com.pulso.expense.repository;

import com.pulso.expense.entity.Expense;
import com.pulso.expense.entity.ExpenseStatus;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface ExpenseRepository extends JpaRepository<Expense, Long>, JpaSpecificationExecutor<Expense> {

    Optional<Expense> findByIdAndBusinessId(Long id, Long businessId);

    List<Expense> findTop5ByBusinessIdAndExpenseDateBetweenOrderByAmountDesc(Long businessId, LocalDate desde, LocalDate hasta);

    /** Compromisos pendientes cuya fecha límite ya llegó o llega pronto (los más urgentes primero). */
    List<Expense> findByBusinessIdAndStatusAndDueDateLessThanEqualOrderByDueDateAsc(
            Long businessId, ExpenseStatus status, LocalDate limite);
}
