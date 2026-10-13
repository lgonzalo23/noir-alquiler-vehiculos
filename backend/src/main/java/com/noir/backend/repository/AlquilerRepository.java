package com.noir.backend.repository;

import com.noir.backend.model.Alquiler;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AlquilerRepository extends JpaRepository<Alquiler, Long> {

    Optional<Alquiler> findByReservaId(Long reservaId);

    List<Alquiler> findByEstado(String estado);
}