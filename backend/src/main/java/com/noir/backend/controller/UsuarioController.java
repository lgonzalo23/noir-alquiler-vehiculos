package com.noir.backend.controller;

import com.noir.backend.dto.UsuarioDTO;
import com.noir.backend.model.Usuario;
import com.noir.backend.service.UsuarioService;

import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @GetMapping
    public List<UsuarioDTO> listar() {
        return usuarioService.listar();
    }

    @GetMapping("/{id}")
    public Optional<UsuarioDTO> buscarPorId(@PathVariable Long id) {
        return usuarioService.buscarPorId(id);
    }

    @GetMapping("/correo")
    public List<UsuarioDTO> buscarPorCorreo(
            @RequestParam String valor) {

        return usuarioService.buscarPorCorreo(valor);
    }

    @GetMapping("/rol")
    public List<UsuarioDTO> buscarPorRol(
            @RequestParam String valor) {

        return usuarioService.buscarPorRol(valor);
    }

    @PostMapping
    public UsuarioDTO guardar(@RequestBody Usuario usuario) {
        return usuarioService.guardar(usuario);
    }

    @PutMapping("/{id}")
    public UsuarioDTO actualizar(
            @PathVariable Long id,
            @RequestBody Usuario usuario) {

        return usuarioService.actualizar(id, usuario);
    }

    @DeleteMapping("/{id}")
    public void eliminar(@PathVariable Long id) {
        usuarioService.eliminar(id);
    }
}