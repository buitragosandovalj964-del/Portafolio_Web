package com.pulso.category.service;

import com.pulso.category.dto.CategoryRequest;
import com.pulso.category.dto.CategoryResponse;
import com.pulso.category.entity.Category;
import com.pulso.category.repository.CategoryRepository;
import com.pulso.common.exception.BusinessRuleException;
import com.pulso.common.exception.ConflictException;
import com.pulso.common.exception.ResourceNotFoundException;
import com.pulso.product.repository.ProductRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CategoryService {

    private final CategoryRepository repositorio;
    private final ProductRepository productos;

    public CategoryService(CategoryRepository repositorio, ProductRepository productos) {
        this.repositorio = repositorio;
        this.productos = productos;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> listar(Long businessId) {
        return repositorio.findByBusinessIdOrderByNameAsc(businessId).stream().map(CategoryResponse::from).toList();
    }

    @Transactional
    public CategoryResponse crear(Long businessId, CategoryRequest solicitud) {
        String nombre = solicitud.name().trim();
        if (repositorio.existsByBusinessIdAndNameIgnoreCase(businessId, nombre)) {
            throw new ConflictException("Ya existe una categoría con ese nombre");
        }
        Category categoria = new Category();
        categoria.setBusinessId(businessId);
        aplicar(categoria, solicitud);
        return CategoryResponse.from(repositorio.save(categoria));
    }

    @Transactional
    public CategoryResponse actualizar(Long businessId, Long id, CategoryRequest solicitud) {
        Category categoria = buscar(businessId, id);
        if (repositorio.existsByBusinessIdAndNameIgnoreCaseAndIdNot(businessId, solicitud.name().trim(), id)) {
            throw new ConflictException("Ya existe una categoría con ese nombre");
        }
        aplicar(categoria, solicitud);
        return CategoryResponse.from(categoria);
    }

    @Transactional
    public void eliminar(Long businessId, Long id) {
        Category categoria = buscar(businessId, id);
        if (productos.existsByBusinessIdAndCategoryId(businessId, id)) {
            throw new BusinessRuleException("No puedes eliminar una categoría que tiene productos asignados");
        }
        repositorio.delete(categoria);
    }

    private Category buscar(Long businessId, Long id) {
        return repositorio.findByIdAndBusinessId(id, businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Categoría"));
    }

    private void aplicar(Category categoria, CategoryRequest solicitud) {
        categoria.setName(solicitud.name().trim());
        categoria.setDescription(solicitud.description() == null || solicitud.description().isBlank()
                ? null : solicitud.description().trim());
    }
}
