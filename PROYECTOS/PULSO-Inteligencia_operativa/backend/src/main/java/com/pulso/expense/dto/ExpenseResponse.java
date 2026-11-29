package com.pulso.expense.dto;

import com.pulso.common.entity.PaymentMethod;
import com.pulso.expense.entity.ExpenseCategory;
import com.pulso.expense.entity.ExpenseStatus;
import java.math.BigDecimal;
import java.time.LocalDate;

public record ExpenseResponse(
        Long id,
        ExpenseCategory category,
        String description,
        BigDecimal amount,
        LocalDate expenseDate,
        LocalDate dueDate,
        ExpenseStatus status,
        PaymentMethod paymentMethod,
        String notes,
        String userName) {
}
