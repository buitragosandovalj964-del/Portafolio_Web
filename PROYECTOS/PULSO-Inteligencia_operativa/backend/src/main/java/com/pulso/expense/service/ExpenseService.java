package com.pulso.expense.service;

import com.pulso.common.audit.AuditService;
import com.pulso.common.exception.BusinessRuleException;
import com.pulso.common.exception.ResourceNotFoundException;
import com.pulso.common.response.PageResponse;
import com.pulso.common.security.AuthenticatedUser;
import com.pulso.expense.dto.ExpenseRequest;
import com.pulso.expense.dto.ExpenseResponse;
import com.pulso.expense.entity.Expense;
import com.pulso.expense.entity.ExpenseCategory;
import com.pulso.expense.entity.ExpenseStatus;
import com.pulso.expense.repository.ExpenseRepository;
import com.pulso.user.entity.User;
import com.pulso.user.repository.UserRepository;
import jakarta.persistence.criteria.Predicate;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ExpenseService {

    private final ExpenseRepository repositorio;
    private final UserRepository usuarios;
    private final AuditService auditoria;
    private final Clock reloj;

    public ExpenseService(ExpenseRepository repositorio, UserRepository usuarios, AuditService auditoria, Clock reloj) {
        this.repositorio = repositorio;
        this.usuarios = usuarios;
        this.auditoria = auditoria;
        this.reloj = reloj;
    }

    @Transactional(readOnly = true)
    public PageResponse<ExpenseResponse> buscar(Long businessId, LocalDate desde, LocalDate hasta,
                                                ExpenseCategory categoria, ExpenseStatus estado, int pagina, int tamano) {
        Specification<Expense> filtro = (raiz, consulta, constructor) -> {
            List<Predicate> condiciones = new ArrayList<>();
            condiciones.add(constructor.equal(raiz.get("businessId"), businessId));
            if (desde != null) {
                condiciones.add(constructor.greaterThanOrEqualTo(raiz.<LocalDate>get("expenseDate"), desde));
            }
            if (hasta != null) {
                condiciones.add(constructor.lessThanOrEqualTo(raiz.<LocalDate>get("expenseDate"), hasta));
            }
            if (categoria != null) {
                condiciones.add(constructor.equal(raiz.get("category"), categoria));
            }
            if (estado != null) {
                condiciones.add(constructor.equal(raiz.get("status"), estado));
            }
            return constructor.and(condiciones.toArray(Predicate[]::new));
        };
        Page<Expense> resultado = repositorio.findAll(filtro,
                PageRequest.of(pagina, Math.min(tamano, 100), Sort.by(Sort.Direction.DESC, "expenseDate", "id")));
        Map<Long, String> nombres = nombresDeUsuarios(resultado.getContent());
        return PageResponse.from(resultado, gasto -> aRespuesta(gasto, nombres.get(gasto.getUserId())));
    }

    /** Pagos pendientes vencidos o que vencen dentro de los próximos N días. */
    @Transactional(readOnly = true)
    public List<ExpenseResponse> proximosVencimientos(Long businessId, int dias, ZoneId zona) {
        LocalDate limite = LocalDate.now(reloj.withZone(zona)).plusDays(dias);
        List<Expense> gastos = repositorio
                .findByBusinessIdAndStatusAndDueDateLessThanEqualOrderByDueDateAsc(businessId, ExpenseStatus.PENDING, limite);
        Map<Long, String> nombres = nombresDeUsuarios(gastos);
        return gastos.stream().map(g -> aRespuesta(g, nombres.get(g.getUserId()))).toList();
    }

    @Transactional
    public ExpenseResponse crear(AuthenticatedUser actor, ExpenseRequest solicitud) {
        Expense gasto = new Expense();
        gasto.setBusinessId(actor.businessId());
        gasto.setUserId(actor.userId());
        aplicar(gasto, solicitud);
        repositorio.save(gasto);
        return aRespuesta(gasto, nombreDe(actor.userId()));
    }

    @Transactional
    public ExpenseResponse actualizar(AuthenticatedUser actor, Long id, ExpenseRequest solicitud) {
        Expense gasto = buscarDelNegocio(actor.businessId(), id);
        aplicar(gasto, solicitud);
        return aRespuesta(gasto, nombreDe(gasto.getUserId()));
    }

    @Transactional
    public ExpenseResponse marcarPagado(AuthenticatedUser actor, Long id) {
        Expense gasto = buscarDelNegocio(actor.businessId(), id);
        gasto.setStatus(ExpenseStatus.PAID);
        return aRespuesta(gasto, nombreDe(gasto.getUserId()));
    }

    @Transactional
    public void eliminar(AuthenticatedUser actor, Long id) {
        Expense gasto = buscarDelNegocio(actor.businessId(), id);
        repositorio.delete(gasto);
        auditoria.registrar(actor, "EXPENSE_DELETED", "Expense", id, gasto.getDescription() + " $" + gasto.getAmount());
    }

    private void aplicar(Expense gasto, ExpenseRequest solicitud) {
        ExpenseStatus estado = solicitud.status() == null ? ExpenseStatus.PAID : solicitud.status();
        if (estado == ExpenseStatus.PENDING && solicitud.dueDate() == null) {
            throw new BusinessRuleException("Un gasto pendiente necesita fecha de vencimiento");
        }
        gasto.setCategory(solicitud.category());
        gasto.setDescription(solicitud.description().trim());
        gasto.setAmount(solicitud.amount());
        gasto.setExpenseDate(solicitud.expenseDate());
        gasto.setDueDate(solicitud.dueDate());
        gasto.setStatus(estado);
        gasto.setPaymentMethod(solicitud.paymentMethod());
        gasto.setNotes(solicitud.notes() == null || solicitud.notes().isBlank() ? null : solicitud.notes().trim());
    }

    private Expense buscarDelNegocio(Long businessId, Long id) {
        return repositorio.findByIdAndBusinessId(id, businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Gasto"));
    }

    private Map<Long, String> nombresDeUsuarios(List<Expense> gastos) {
        return usuarios.findAllById(gastos.stream().map(Expense::getUserId).collect(Collectors.toSet()))
                .stream().collect(Collectors.toMap(User::getId, User::getFullName));
    }

    private String nombreDe(Long usuarioId) {
        return usuarios.findById(usuarioId).map(User::getFullName).orElse(null);
    }

    private ExpenseResponse aRespuesta(Expense g, String nombreUsuario) {
        return new ExpenseResponse(g.getId(), g.getCategory(), g.getDescription(), g.getAmount(), g.getExpenseDate(),
                g.getDueDate(), g.getStatus(), g.getPaymentMethod(), g.getNotes(), nombreUsuario);
    }
}
