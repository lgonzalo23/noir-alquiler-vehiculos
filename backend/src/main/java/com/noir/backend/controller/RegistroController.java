package com.noir.backend.controller;

import com.noir.backend.dto.UsuarioDTO;
import com.noir.backend.model.Usuario;
import com.noir.backend.service.UsuarioService;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/registro")
public class RegistroController {

    private final UsuarioService usuarioService;

    public RegistroController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @PostMapping
    public UsuarioDTO registrar(@RequestBody Usuario usuario) {
        return usuarioService.registrar(usuario);
    }
}
