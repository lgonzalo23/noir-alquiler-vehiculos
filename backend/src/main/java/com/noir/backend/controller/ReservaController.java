package com.noir.backend.controller;

import com.noir.backend.dto.ReservaDTO;
import com.noir.backend.dto.ReservaRequestDTO;
import com.noir.backend.model.Reserva;
import com.noir.backend.service.ReservaService;

import java.util.List;
import java.util.Optional;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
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
@RequestMapping("/api/reservas")
public class ReservaController {
    private final ReservaService servicio;

    public ReservaController(ReservaService servicio) {
        this.servicio = servicio;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<ReservaDTO> listar() {
        return servicio.listar();
    }

    @GetMapping("/{id}")
    public Optional<ReservaDTO> obtener(@PathVariable Long id, Authentication auth) {
        return servicio.buscarPorId(id, auth.getName(), esAdmin(auth));
    }

    @GetMapping("/usuario/{usuarioId}")
    public List<ReservaDTO> porUsuario(@PathVariable Long usuarioId, Authentication auth) {
        return servicio.buscarPorUsuario(usuarioId, auth.getName(), esAdmin(auth));
    }

    @GetMapping("/vehiculo/{vehiculoId}")
    @PreAuthorize("hasRole('ADMIN')")
    public List<ReservaDTO> porVehiculo(@PathVariable Long vehiculoId) {
        return servicio.buscarPorVehiculo(vehiculoId);
    }

    @GetMapping("/estado")
    @PreAuthorize("hasRole('ADMIN')")
    public List<ReservaDTO> porEstado(@RequestParam String valor) {
        return servicio.buscarPorEstado(valor);
    }

    @PostMapping
    public ReservaDTO crear(@RequestBody ReservaRequestDTO datos, Authentication auth) {
        return servicio.guardar(auth.getName(), datos);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ReservaDTO actualizar(@PathVariable Long id, @RequestBody Reserva datos) {
        return servicio.actualizar(id, datos);
    }

    @PutMapping("/{id}/confirmar")
    @PreAuthorize("hasRole('ADMIN')")
    public ReservaDTO confirmar(@PathVariable Long id) {
        return servicio.confirmar(id);
    }

    @PutMapping("/{id}/cancelar")
    public ReservaDTO cancelar(@PathVariable Long id, Authentication auth) {
        return servicio.cancelar(id, auth.getName(), esAdmin(auth));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void eliminar(@PathVariable Long id) {
        servicio.eliminar(id);
    }

    private boolean esAdmin(Authentication auth) {
        return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }
}
