package com.noir.backend.controller;

import com.noir.backend.dto.ReservaDTO;
import com.noir.backend.model.Reserva;
import com.noir.backend.service.ReservaService;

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
@RequestMapping("/api/reservas")
public class ReservaController {

    private final ReservaService reservaService;

    public ReservaController(ReservaService reservaService) {
        this.reservaService = reservaService;
    }

    @GetMapping
    public List<ReservaDTO> listar() {
        return reservaService.listar();
    }

    @GetMapping("/{id}")
    public Optional<ReservaDTO> buscarPorId(@PathVariable Long id) {
        return reservaService.buscarPorId(id);
    }

    @GetMapping("/usuario/{usuarioId}")
    public List<ReservaDTO> buscarPorUsuario(@PathVariable Long usuarioId) {
        return reservaService.buscarPorUsuario(usuarioId);
    }

    @GetMapping("/vehiculo/{vehiculoId}")
    public List<ReservaDTO> buscarPorVehiculo(@PathVariable Long vehiculoId) {
        return reservaService.buscarPorVehiculo(vehiculoId);
    }

    @GetMapping("/estado")
    public List<ReservaDTO> buscarPorEstado(@RequestParam String valor) {
        return reservaService.buscarPorEstado(valor);
    }

    @PostMapping
    public ReservaDTO guardar(@RequestBody Reserva reserva) {
        return reservaService.guardar(reserva);
    }

    @PutMapping("/{id}")
    public ReservaDTO actualizar(
            @PathVariable Long id,
            @RequestBody Reserva reserva) {

        return reservaService.actualizar(id, reserva);
    }

    @PutMapping("/{id}/confirmar")
    @PreAuthorize("hasRole('ADMIN')")
    public ReservaDTO confirmar(@PathVariable Long id) {
        return reservaService.confirmar(id);
    }

    @PutMapping("/{id}/cancelar")
    public ReservaDTO cancelar(@PathVariable Long id) {
        return reservaService.cancelar(id);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void eliminar(@PathVariable Long id) {
        reservaService.eliminar(id);
    }
}