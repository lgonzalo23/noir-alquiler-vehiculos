package com.noir.backend.repository;

import com.noir.backend.model.Usuario;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findByCorreo(String correo);

    @Query("SELECT COUNT(u) > 0 FROM Usuario u WHERE LOWER(TRIM(u.correo)) = :correo")
    boolean existsByCorreoNormalizado(@Param("correo") String correo);

    @Query("SELECT u FROM Usuario u WHERE u.correo LIKE %:correo%")
    List<Usuario> buscarPorCorreo(@Param("correo") String correo);

    @Query("SELECT u FROM Usuario u WHERE u.rol = :rol")
    List<Usuario> buscarPorRol(@Param("rol") String rol);
}
