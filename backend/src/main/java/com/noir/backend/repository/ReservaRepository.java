package com.noir.backend.repository;

import com.noir.backend.model.Reserva;

import jakarta.persistence.LockModeType;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

public interface ReservaRepository extends JpaRepository<Reserva, Long> {
    List<Reserva> findByUsuarioId(Long usuarioId);

    List<Reserva> findByVehiculoId(Long vehiculoId);

    List<Reserva> findByEstado(String estado);

    boolean existsByVehiculoId(Long vehiculoId);

    @Modifying
    @Query("update Reserva r set r.estado = 'VENCIDA' where r.estado = 'PENDIENTE' and r.fechaInicio < :hoy")
    int vencerPendientes(LocalDate hoy);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from Reserva r where r.id = :id")
    Optional<Reserva> bloquearPorId(Long id);

    @Query("""
            select r.id from Reserva r
            where r.vehiculo.id = :vehiculoId
              and (r.estado = 'CONFIRMADA' or (r.estado = 'PENDIENTE' and r.fechaInicio >= :hoy))
              and r.fechaInicio < :fechaFin
              and r.fechaFin > :fechaInicio
            """)
    List<Long> buscarActivasSuperpuestas(Long vehiculoId, LocalDate fechaInicio, LocalDate fechaFin, LocalDate hoy);
}
