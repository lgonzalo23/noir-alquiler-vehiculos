package com.noir.backend.controller;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice(assignableTypes = { ModeloVehiculoController.class, VehiculoController.class,
        ReservaController.class, AlquilerController.class, RegistroController.class, CategoriaController.class,
        AuthController.class, UsuarioController.class })
public class ErroresFlota {
    @ExceptionHandler(ResponseStatusException.class)
    public ProblemDetail estado(ResponseStatusException error) {
        return error.getBody();
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ProblemDetail formato() {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Revisa el formato de los datos enviados.");
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ProblemDetail integridad() {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT,
                "El registro está duplicado o tiene datos asociados.");
    }
}
