package com.noir.backend.controller;

import com.noir.backend.model.Vehiculo;
import com.noir.backend.service.VehiculoService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/vehiculos")
public class VehiculoController {

    private final VehiculoService vehiculoService;

    public VehiculoController(
            VehiculoService vehiculoService) {

        this.vehiculoService = vehiculoService;
    }

    @GetMapping
    public List<Vehiculo> listar() {
        return vehiculoService.listar();
    }

    @GetMapping("/{id}")
    public Optional<Vehiculo> buscarPorId(
            @PathVariable Long id) {

        return vehiculoService.buscarPorId(id);
    }

    @GetMapping("/marca")
    public List<Vehiculo> buscarPorMarca(
            @RequestParam String nombre) {

        return vehiculoService.buscarPorMarca(nombre);
    }

    @GetMapping("/categoria")
    public List<Vehiculo> buscarPorCategoria(
            @RequestParam String nombre) {

        return vehiculoService
                .buscarPorCategoria(nombre);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Vehiculo guardar(
            @RequestBody Vehiculo vehiculo) {

        return vehiculoService.guardar(vehiculo);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Vehiculo actualizar(
            @PathVariable Long id,
            @RequestBody Vehiculo vehiculo) {

        return vehiculoService
                .actualizar(id, vehiculo);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void eliminar(
            @PathVariable Long id) {

        vehiculoService.eliminar(id);
    }
}