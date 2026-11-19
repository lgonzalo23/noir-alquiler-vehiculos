package com.noir.backend.service;

import com.noir.backend.dto.PerfilUpdateDTO;
import com.noir.backend.dto.UsuarioDTO;
import com.noir.backend.model.Usuario;
import com.noir.backend.repository.UsuarioRepository;

import java.util.List;
import java.util.Locale;
import java.util.Optional;

import org.hibernate.exception.ConstraintViolationException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UsuarioService {

    private static final String INDICE_CORREO = "uk_usuarios_correo";

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<UsuarioDTO> listar() {
        return usuarioRepository.findAll().stream().map(this::convertirADTO).toList();
    }

    public List<UsuarioDTO> buscarPorCorreo(String correo) {
        return usuarioRepository.buscarPorCorreo(correo).stream().map(this::convertirADTO).toList();
    }

    public List<UsuarioDTO> buscarPorRol(String rol) {
        return usuarioRepository.buscarPorRol(rol).stream().map(this::convertirADTO).toList();
    }

    public Optional<UsuarioDTO> buscarExactoPorCorreo(String correo) {
        return usuarioRepository.findByCorreo(correo).map(this::convertirADTO);
    }

    public Optional<UsuarioDTO> buscarPorId(Long id) {
        return usuarioRepository.findById(id).map(this::convertirADTO);
    }

    public UsuarioDTO guardar(Usuario usuario) {
        usuario.setPassword(passwordEncoder.encode(usuario.getPassword()));
        Usuario usuarioGuardado = guardarUsuario(usuario);
        return convertirADTO(usuarioGuardado);
    }

    public UsuarioDTO registrar(Usuario usuario) {
        if (usuario.getCorreo() == null || usuario.getCorreo().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ingresa el correo electrónico.");
        }
        String correo = usuario.getCorreo().trim().toLowerCase(Locale.ROOT);
        if (usuarioRepository.existsByCorreoNormalizado(correo)) {
            throw correoDuplicado();
        }

        usuario.setCorreo(correo);

        usuario.setId(null);
        usuario.setRol("USER");
        usuario.setEstado(true);

        return guardar(usuario);
    }

    public UsuarioDTO actualizar(Long id, Usuario usuario) {
        Usuario usuarioExistente = usuarioRepository.findById(id).orElseThrow();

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

        Usuario usuarioActualizado = guardarUsuario(usuarioExistente);
        return convertirADTO(usuarioActualizado);
    }

    public void eliminar(Long id) {
        usuarioRepository.deleteById(id);
    }

    public UsuarioDTO actualizarPerfil(String correo, PerfilUpdateDTO datos) {
        String telefono = datos.getTelefono();
        if (telefono == null || !telefono.matches("[0-9]{9}")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El teléfono debe tener exactamente 9 dígitos.");
        }
        Usuario usuario = usuarioRepository.findByCorreo(correo).orElseThrow();

        usuario.setNombres(datos.getNombres());
        usuario.setApellidos(datos.getApellidos());
        usuario.setTelefono(telefono);

        Usuario usuarioActualizado = usuarioRepository.save(usuario);

        return convertirADTO(usuarioActualizado);
    }

    private Usuario guardarUsuario(Usuario usuario) {
        try {
            return usuarioRepository.saveAndFlush(usuario);
        } catch (DataIntegrityViolationException error) {
            for (Throwable causa = error; causa != null; causa = causa.getCause()) {
                if (causa instanceof ConstraintViolationException violacion) {
                    String restriccion = violacion.getConstraintName();
                    if (INDICE_CORREO.equals(restriccion)
                            || (restriccion != null && restriccion.endsWith("." + INDICE_CORREO))) {
                        throw correoDuplicado();
                    }
                }
            }
            throw error;
        }
    }

    private ResponseStatusException correoDuplicado() {
        return new ResponseStatusException(HttpStatus.CONFLICT, "El correo electrónico ya está registrado.");
    }

    private UsuarioDTO convertirADTO(Usuario usuario) {
        return new UsuarioDTO(usuario.getId(), usuario.getNombres(), usuario.getApellidos(), usuario.getDni(),
                usuario.getTelefono(), usuario.getCorreo(), usuario.getRol(), usuario.getEstado());
    }
}
