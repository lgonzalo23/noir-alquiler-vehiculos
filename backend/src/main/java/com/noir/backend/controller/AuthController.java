package com.noir.backend.controller;

import com.noir.backend.dto.LoginDTO;
import com.noir.backend.dto.LoginResponseDTO;
import com.noir.backend.dto.PerfilUpdateDTO;
import com.noir.backend.dto.UsuarioDTO;
import com.noir.backend.security.JwtUtil;
import com.noir.backend.service.UsuarioService;

import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UsuarioService usuarioService;

    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

    public AuthController(UsuarioService usuarioService, AuthenticationManager authenticationManager,
            JwtUtil jwtUtil) {
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
        this.usuarioService = usuarioService;
    }

    @PostMapping("/login")
    public LoginResponseDTO login(@RequestBody LoginDTO datos) {
        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    UsernamePasswordAuthenticationToken.unauthenticated(datos.getCorreo(), datos.getPassword()));
        } catch (BadCredentialsException | DisabledException ex) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciales incorrectas");
        }

        String correo = authentication.getName();
        String rol = authentication.getAuthorities().iterator().next().getAuthority().substring("ROLE_".length());
        return new LoginResponseDTO(jwtUtil.generarToken(correo, rol), correo, rol);
    }

    @GetMapping("/me")
    public UsuarioDTO usuarioActual(Authentication authentication) {
        return usuarioService.buscarExactoPorCorreo(authentication.getName()).orElseThrow();
    }

    @PutMapping("/me")
    public UsuarioDTO actualizarPerfil(Authentication authentication, @RequestBody PerfilUpdateDTO datos) {
        return usuarioService.actualizarPerfil(authentication.getName(), datos);
    }
}
