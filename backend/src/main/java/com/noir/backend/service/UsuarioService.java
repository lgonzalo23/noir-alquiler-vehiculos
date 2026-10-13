package com.noir.backend.service;

import com.noir.backend.dto.PerfilUpdateDTO;
import com.noir.backend.dto.UsuarioDTO;
import com.noir.backend.model.Usuario;
import com.noir.backend.repository.UsuarioRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder) {

        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<UsuarioDTO> listar() {
        return usuarioRepository.findAll()
                .stream()
                .map(this::convertirADTO)
                .toList();
    }

    public List<UsuarioDTO> buscarPorCorreo(String correo) {
        return usuarioRepository.buscarPorCorreo(correo)
                .stream()
                .map(this::convertirADTO)
                .toList();
    }

    public List<UsuarioDTO> buscarPorRol(String rol) {
        return usuarioRepository.buscarPorRol(rol)
                .stream()
                .map(this::convertirADTO)
                .toList();
    }

    public Optional<UsuarioDTO> buscarExactoPorCorreo(String correo) {
        return usuarioRepository.findByCorreo(correo)
                .map(this::convertirADTO);
    }

    public Optional<UsuarioDTO> buscarPorId(Long id) {
        return usuarioRepository.findById(id)
                .map(this::convertirADTO);
    }

    public UsuarioDTO guardar(Usuario usuario) {
        usuario.setPassword(passwordEncoder.encode(usuario.getPassword()));
        Usuario usuarioGuardado = usuarioRepository.save(usuario);
        return convertirADTO(usuarioGuardado);
    }

    public UsuarioDTO registrar(Usuario usuario) {

        if (usuarioRepository.findByCorreo(usuario.getCorreo()).isPresent()) {
            throw new RuntimeException("El correo ya está registrado");
        }

        usuario.setId(null);
        usuario.setRol("USER");
        usuario.setEstado(true);

        return guardar(usuario);
    }

    public UsuarioDTO actualizar(Long id, Usuario usuario) {
        Usuario usuarioExistente = usuarioRepository
                .findById(id)
                .orElseThrow();

        usuarioExistente.setNombres(usuario.getNombres());
        usuarioExistente.setApellidos(usuario.getApellidos());
        usuarioExistente.setDni(usuario.getDni());
        usuarioExistente.setTelefono(usuario.getTelefono());
        usuarioExistente.setCorreo(usuario.getCorreo());
        usuarioExistente.setRol(usuario.getRol());
        usuarioExistente.setEstado(usuario.getEstado());

        if (usuario.getPassword() != null && !usuario.getPassword().isBlank()) {
            usuarioExistente.setPassword(passwordEncoder.encode(usuario.getPassword()));
        }

        Usuario usuarioActualizado = usuarioRepository.save(usuarioExistente);
        return convertirADTO(usuarioActualizado);
    }

    public void eliminar(Long id) {
        usuarioRepository.deleteById(id);
    }

    private UsuarioDTO convertirADTO(Usuario usuario) {
        return new UsuarioDTO(
                usuario.getId(),
                usuario.getNombres(),
                usuario.getApellidos(),
                usuario.getDni(),
                usuario.getTelefono(),
                usuario.getCorreo(),
                usuario.getRol(),
                usuario.getEstado());
    }

    public UsuarioDTO actualizarPerfil(
            String correo,
            PerfilUpdateDTO datos) {

        Usuario usuario = usuarioRepository
                .findByCorreo(correo)
                .orElseThrow();

        usuario.setNombres(datos.getNombres());
        usuario.setApellidos(datos.getApellidos());
        usuario.setTelefono(datos.getTelefono());

        Usuario usuarioActualizado = usuarioRepository.save(usuario);

        return convertirADTO(usuarioActualizado);
    }
}
