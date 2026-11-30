package com.noir.backend.controller;

import com.noir.backend.dto.AlquilerDTO;
import com.noir.backend.dto.AlquilerRequestDTO;
import com.noir.backend.service.AlquilerService;

import java.util.List;
import java.util.Optional;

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
@RequestMapping("/api/alquileres")
public class AlquilerController {

    private final AlquilerService alquilerService;

    public AlquilerController(AlquilerService alquilerService) {
        this.alquilerService = alquilerService;
    }

    @GetMapping
    public List<AlquilerDTO> listar() {
        return alquilerService.listar();
    }

    @GetMapping("/{id}")
    public Optional<AlquilerDTO> buscarPorId(@PathVariable Long id) {
        return alquilerService.buscarPorId(id);
    }

    @GetMapping("/estado")
    public List<AlquilerDTO> buscarPorEstado(@RequestParam String valor) {
        return alquilerService.buscarPorEstado(valor);
    }

    @PostMapping
    public AlquilerDTO guardar(@RequestBody AlquilerRequestDTO datos) {
        Long reservaId = datos.getReserva() == null ? null : datos.getReserva().getId();
        return alquilerService.guardar(reservaId);
    }

    @PutMapping("/{id}/finalizar")
    public AlquilerDTO finalizar(@PathVariable Long id) {
        return alquilerService.finalizar(id);
    }

    @DeleteMapping("/{id}")
    public void eliminar(@PathVariable Long id) {
        alquilerService.eliminar(id);
    }
}
