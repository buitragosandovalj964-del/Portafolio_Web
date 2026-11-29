package com.pulso.expense.dto;

import com.pulso.common.entity.PaymentMethod;
import com.pulso.expense.entity.ExpenseCategory;
import com.pulso.expense.entity.ExpenseStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

public record ExpenseRequest(
        @NotNull(message = "La categoría es obligatoria") ExpenseCategory category,
        @NotBlank(message = "La descripción es obligatoria") @Size(max = 200) String description,
        @NotNull(message = "El valor es obligatorio") @DecimalMin(value = "0.01", message = "El valor debe ser mayor a 0")
        @Digits(integer = 12, fraction = 2) BigDecimal amount,
        @NotNull(message = "La fecha es obligatoria") LocalDate expenseDate,
        LocalDate dueDate,
        ExpenseStatus status,
        @NotNull(message = "El método de pago es obligatorio") PaymentMethod paymentMethod,
        @Size(max = 500) String notes) {
}
