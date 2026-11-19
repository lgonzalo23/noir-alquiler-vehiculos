package com.noir.backend.controller;

import com.noir.backend.dto.ModeloVehiculoDTO;
import com.noir.backend.service.ModeloVehiculoService;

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
@RequestMapping("/api/modelos")
public class ModeloVehiculoController {
    private final ModeloVehiculoService servicio;

    public ModeloVehiculoController(ModeloVehiculoService servicio) {
        this.servicio = servicio;
    }

    @GetMapping
    public List<ModeloVehiculoDTO> listar(@RequestParam(required = false) String marca,
            @RequestParam(required = false) String categoria) {
        return servicio.listar(marca, categoria);
    }

    @GetMapping("/{id}")
    public ModeloVehiculoDTO obtener(@PathVariable Long id) {
        return servicio.obtener(id);
    }

    @PostMapping
    public ModeloVehiculoDTO crear(@RequestBody ModeloVehiculoDTO datos) {
        return servicio.guardar(null, datos);
    }

    @PutMapping("/{id}")
    public ModeloVehiculoDTO actualizar(@PathVariable Long id, @RequestBody ModeloVehiculoDTO datos) {
        return servicio.guardar(id, datos);
    }

    @DeleteMapping("/{id}")
    public void eliminar(@PathVariable Long id) {
        servicio.eliminar(id);
    }
}
