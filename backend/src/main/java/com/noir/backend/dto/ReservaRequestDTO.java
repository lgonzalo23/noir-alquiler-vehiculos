package com.noir.backend.dto;

import java.time.LocalDate;

public class ReservaRequestDTO {

    private Long modeloVehiculoId;
    private LocalDate fechaInicio;
    private LocalDate fechaFin;

    public ReservaRequestDTO() {
    }

    public ReservaRequestDTO(Long modeloVehiculoId, LocalDate fechaInicio, LocalDate fechaFin) {
        this.modeloVehiculoId = modeloVehiculoId;
        this.fechaInicio = fechaInicio;
        this.fechaFin = fechaFin;
    }

    public Long getModeloVehiculoId() {
        return modeloVehiculoId;
    }

    public void setModeloVehiculoId(Long modeloVehiculoId) {
        this.modeloVehiculoId = modeloVehiculoId;
    }

    public LocalDate getFechaInicio() {
        return fechaInicio;
    }

    public void setFechaInicio(LocalDate fechaInicio) {
        this.fechaInicio = fechaInicio;
    }

    public LocalDate getFechaFin() {
        return fechaFin;
    }

    public void setFechaFin(LocalDate fechaFin) {
        this.fechaFin = fechaFin;
    }
}
