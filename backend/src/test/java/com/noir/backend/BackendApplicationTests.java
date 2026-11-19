package com.noir.backend;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.noir.backend.model.Usuario;
import com.noir.backend.service.UsuarioService;

import java.util.List;
import java.util.Locale;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

@ActiveProfiles("test")
@SpringBootTest
@AutoConfigureMockMvc
class BackendApplicationTests {

    private static final String PASSWORD = "PruebaNoir123*";

    @Autowired
    private MockMvc mvc;

    @Autowired
    private UsuarioService usuarios;

    @Test
    @Transactional
    void autenticaAmbosRolesYElRegistroPublicoSoloCreaUsuarios() throws Exception {
        String correoAdmin = "admin-" + UUID.randomUUID() + "@noir.test";
        String correoCliente = "cliente-" + UUID.randomUUID() + "@noir.test";
        Usuario admin = new Usuario();
        admin.setNombres("Administrador");
        admin.setCorreo(correoAdmin);
        admin.setPassword(PASSWORD);
        admin.setRol("ADMIN");
        admin.setEstado(true);
        usuarios.guardar(admin);

        mvc.perform(post("/api/registro").contentType(MediaType.APPLICATION_JSON).content("""
                {"correo":"%s","password":"%s","nombres":"Cliente","rol":"ADMIN","estado":false}
                """.formatted(correoCliente, PASSWORD)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rol").value("USER"))
                .andExpect(jsonPath("$.estado").value(true));

        String tokenAdmin = iniciarSesion(correoAdmin, "ADMIN");
        String tokenCliente = iniciarSesion(correoCliente, "USER");

        mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + tokenCliente))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.correo").value(correoCliente));
        mvc.perform(get("/api/usuarios").header("Authorization", "Bearer " + tokenAdmin))
                .andExpect(status().isOk());
        mvc.perform(get("/api/usuarios").header("Authorization", "Bearer " + tokenCliente))
                .andExpect(status().isForbidden());
    }

    @Test
    @Transactional
    void normalizaCorreoYDevuelveConflictoPorDuplicado() throws Exception {
        String correo = "cliente-" + UUID.randomUUID() + "@noir.test";
        mvc.perform(post("/api/registro").contentType(MediaType.APPLICATION_JSON).content("""
                {"correo":"  %s  ","password":"%s"}
                """.formatted(correo.toUpperCase(Locale.ROOT), PASSWORD)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.correo").value(correo))
                .andExpect(jsonPath("$.rol").value("USER"));

        mvc.perform(post("/api/registro").contentType(MediaType.APPLICATION_JSON).content("""
                {"correo":"%s","password":"%s"}
                """.formatted(correo, PASSWORD)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("El correo electrónico ya está registrado."));

        String token = iniciarSesion(correo, "USER");
        for (String telefono : List.of("null", "\"98765ABCD\"", "\"98765432\"", "\"9876543210\"", "\"98765 321\"")) {
            mvc.perform(put("/api/auth/me").header("Authorization", "Bearer " + token)
                    .contentType(MediaType.APPLICATION_JSON).content("""
                        {"nombres":"Cliente","apellidos":"Noir","telefono":%s}
                        """.formatted(telefono)))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.detail").value("El teléfono debe tener exactamente 9 dígitos."));
        }
        mvc.perform(put("/api/auth/me").header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON).content("""
                    {"nombres":"Cliente","apellidos":"Noir","telefono":"012345678"}
                    """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.telefono").value("012345678"));
    }

    @Test
    @Transactional
    void validaNombreAlCrearYActualizarCategorias() throws Exception {
        String correoAdmin = "admin-" + UUID.randomUUID() + "@noir.test";
        Usuario admin = new Usuario();
        admin.setCorreo(correoAdmin);
        admin.setPassword(PASSWORD);
        admin.setRol("ADMIN");
        admin.setEstado(true);
        usuarios.guardar(admin);
        String bearer = "Bearer " + iniciarSesion(correoAdmin, "ADMIN");
        String creada = mvc.perform(post("/api/categorias").header("Authorization", bearer)
                .contentType(MediaType.APPLICATION_JSON).content("""
                    {"nombre":"Categoría de prueba"}
                    """))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        Number id = JsonPath.read(creada, "$.id");
        for (String nombre : List.of("null", "\"\"", "\"   \"")) {
            String cuerpo = """
                {"nombre":%s}
                """.formatted(nombre);
            mvc.perform(post("/api/categorias").header("Authorization", bearer)
                    .contentType(MediaType.APPLICATION_JSON).content(cuerpo))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.detail").value("Ingresa el nombre de la categoría."));
            mvc.perform(put("/api/categorias/{id}", id).header("Authorization", bearer)
                    .contentType(MediaType.APPLICATION_JSON).content(cuerpo))
                    .andExpect(status().isBadRequest());
        }
        mvc.perform(put("/api/categorias/{id}", id).header("Authorization", bearer)
                .contentType(MediaType.APPLICATION_JSON).content("""
                    {"nombre":"Categoría actualizada"}
                    """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nombre").value("Categoría actualizada"));
    }

    private String iniciarSesion(String correo, String rol) throws Exception {
        String respuesta = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content("""
                {"correo":"%s","password":"%s"}
                """.formatted(correo, PASSWORD)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rol").value(rol))
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(respuesta, "$.token");
    }
}
