package com.noir.backend.controller;

import com.noir.backend.dto.PerfilUpdateDTO;
import com.noir.backend.dto.UsuarioDTO;
import com.noir.backend.service.UsuarioService;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UsuarioService usuarioService;

    public AuthController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @GetMapping("/me")
    public UsuarioDTO usuarioActual(Authentication authentication) {

        return usuarioService
                .buscarExactoPorCorreo(authentication.getName())
                .orElseThrow();
    }

    @PutMapping("/me")
    public UsuarioDTO actualizarPerfil(
            Authentication authentication,
            @RequestBody PerfilUpdateDTO datos) {

        return usuarioService.actualizarPerfil(
                authentication.getName(),
                datos);
    }
}