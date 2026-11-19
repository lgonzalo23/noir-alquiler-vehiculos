package com.noir.backend.config;

import com.noir.backend.model.Usuario;
import com.noir.backend.repository.UsuarioRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@Profile("dev")
public class DataInitializer {

    @Bean
    public CommandLineRunner cargarUsuariosIniciales(UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder) {

        return args -> {
            if (usuarioRepository.findByCorreo("admin@noir.com").isEmpty()) {
                Usuario admin = new Usuario();
                admin.setNombres("Administrador");
                admin.setApellidos("NOIR");
                admin.setDni("00000000");
                admin.setTelefono("900000000");
                admin.setCorreo("admin@noir.com");
                admin.setPassword(passwordEncoder.encode("Admin123*"));
                admin.setRol("ADMIN");
                admin.setEstado(true);
                usuarioRepository.save(admin);
            }

            if (usuarioRepository.findByCorreo("user@noir.com").isEmpty()) {
                Usuario user = new Usuario();
                user.setNombres("Usuario");
                user.setApellidos("NOIR");
                user.setDni("11111111");
                user.setTelefono("911111111");
                user.setCorreo("user@noir.com");
                user.setPassword(passwordEncoder.encode("User123*"));
                user.setRol("USER");
                user.setEstado(true);
                usuarioRepository.save(user);
            }
        };
    }
}
