package com.noir.backend.repository;

import com.noir.backend.model.Vehiculo;

import jakarta.persistence.LockModeType;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

public interface VehiculoRepository extends JpaRepository<Vehiculo, Long> {
    List<Vehiculo> findByModeloVehiculoMarcaContainingIgnoreCase(String marca);

    List<Vehiculo> findByModeloVehiculoCategoriaNombreIgnoreCase(String categoria);

    long countByModeloVehiculoId(Long modeloId);

    boolean existsByPlaca(String placa);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    List<Vehiculo> findByModeloVehiculoIdOrderByIdAsc(Long modeloId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select v from Vehiculo v where v.id = :id")
    Optional<Vehiculo> bloquearPorId(Long id);
}
