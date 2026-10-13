package com.noir.backend.repository;

import com.noir.backend.model.Reserva;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface ReservaRepository extends JpaRepository<Reserva, Long> {

    List<Reserva> findByUsuarioId(Long usuarioId);

    List<Reserva> findByVehiculoId(Long vehiculoId);

    List<Reserva> findByEstado(String estado);

    @Query("""
           SELECT r
           FROM Reserva r
           WHERE r.vehiculo.id = :vehiculoId
           AND r.estado = 'CONFIRMADA'
           AND r.fechaInicio < :fechaFin
           AND r.fechaFin > :fechaInicio
           """)
    List<Reserva> buscarReservasConfirmadasEnPeriodo(
            @Param("vehiculoId") Long vehiculoId,
            @Param("fechaInicio") LocalDate fechaInicio,
            @Param("fechaFin") LocalDate fechaFin
    );
}