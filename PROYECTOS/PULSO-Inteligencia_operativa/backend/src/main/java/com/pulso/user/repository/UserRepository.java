package com.pulso.user.repository;

import com.pulso.user.entity.User;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    /** Siempre se busca por (id + negocio): un ID de otro negocio simplemente "no existe". */
    Optional<User> findByIdAndBusinessId(Long id, Long businessId);

    List<User> findByBusinessIdOrderByFullNameAsc(Long businessId);
}
