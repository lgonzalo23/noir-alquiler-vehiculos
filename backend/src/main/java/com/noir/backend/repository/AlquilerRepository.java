package com.noir.backend.repository;

import com.noir.backend.model.Alquiler;

import jakarta.persistence.LockModeType;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AlquilerRepository extends JpaRepository<Alquiler, Long> {

    Optional<Alquiler> findByReservaId(Long reservaId);

    boolean existsByReservaVehiculoIdAndEstado(Long vehiculoId, String estado);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select a from Alquiler a where a.id = :id")
    Optional<Alquiler> bloquearPorId(@Param("id") Long id);

    List<Alquiler> findByEstado(String estado);
}
