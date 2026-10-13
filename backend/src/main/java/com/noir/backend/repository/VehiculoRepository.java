package com.noir.backend.repository;

import com.noir.backend.model.Vehiculo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface VehiculoRepository extends JpaRepository<Vehiculo, Long> {

    @Query("SELECT v FROM Vehiculo v WHERE v.marca LIKE %:marca%")
    List<Vehiculo> buscarPorMarca(@Param("marca") String marca);

    @Query("SELECT v FROM Vehiculo v WHERE v.categoria.nombre = :categoria")
    List<Vehiculo> buscarPorCategoria(
            @Param("categoria") String categoria);
}