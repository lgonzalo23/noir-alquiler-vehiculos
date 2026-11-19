package com.noir.backend.controller;

import com.noir.backend.dto.AlquilerDTO;
import com.noir.backend.model.Alquiler;
import com.noir.backend.service.AlquilerService;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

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
    public AlquilerDTO guardar(@RequestBody Alquiler alquiler) {
        return alquilerService.guardar(alquiler);
    }

    @PutMapping("/{id}/finalizar")
    public AlquilerDTO finalizar(@PathVariable Long id, @RequestBody Map<String, String> datos) {
        String fecha = datos.get("fechaDevolucion");
        LocalDate fechaDevolucion = null;
        if (fecha != null && !fecha.isBlank()) {
            try {
                fechaDevolucion = LocalDate.parse(fecha);
            } catch (DateTimeParseException error) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Indica una fecha de devolución válida.");
            }
        }

        return alquilerService.finalizar(id, fechaDevolucion);
    }

    @DeleteMapping("/{id}")
    public void eliminar(@PathVariable Long id) {
        alquilerService.eliminar(id);
    }
}
