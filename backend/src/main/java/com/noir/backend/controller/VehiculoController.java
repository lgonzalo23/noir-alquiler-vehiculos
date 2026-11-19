package com.noir.backend.controller;

import com.noir.backend.dto.VehiculoDTO;
import com.noir.backend.service.VehiculoService;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/vehiculos")
public class VehiculoController {
    private final VehiculoService servicio;

    public VehiculoController(VehiculoService servicio) {
        this.servicio = servicio;
    }

    @GetMapping
    public List<VehiculoDTO> listar() {
        return servicio.listar();
    }

    @GetMapping("/{id}")
    public VehiculoDTO obtener(@PathVariable Long id) {
        return servicio.buscarPorId(id);
    }

    @GetMapping("/marca")
    public List<VehiculoDTO> porMarca(@RequestParam String nombre) {
        return servicio.buscarPorMarca(nombre);
    }

    @GetMapping("/categoria")
    public List<VehiculoDTO> porCategoria(@RequestParam String nombre) {
        return servicio.buscarPorCategoria(nombre);
    }

    @PostMapping
    public VehiculoDTO crear(@RequestBody VehiculoDTO datos) {
        return servicio.guardar(null, datos);
    }

    @PutMapping("/{id}")
    public VehiculoDTO actualizar(@PathVariable Long id, @RequestBody VehiculoDTO datos) {
        return servicio.guardar(id, datos);
    }

    @DeleteMapping("/{id}")
    public void eliminar(@PathVariable Long id) {
        servicio.eliminar(id);
    }
}
