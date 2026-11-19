package com.noir.backend.dto;

public class VehiculoDTO {

    private Long id;
    private String placa;
    private String estado;
    private Long modeloVehiculoId;
    private String marca;
    private String modelo;

    public VehiculoDTO() {
    }

    public VehiculoDTO(Long id, String placa, String estado, Long modeloVehiculoId, String marca,
            String modelo) {
        this.id = id;
        this.placa = placa;
        this.estado = estado;
        this.modeloVehiculoId = modeloVehiculoId;
        this.marca = marca;
        this.modelo = modelo;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getPlaca() {
        return placa;
    }

    public void setPlaca(String placa) {
        this.placa = placa;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }

    public Long getModeloVehiculoId() {
        return modeloVehiculoId;
    }

    public void setModeloVehiculoId(Long modeloVehiculoId) {
        this.modeloVehiculoId = modeloVehiculoId;
    }

    public String getMarca() {
        return marca;
    }

    public void setMarca(String marca) {
        this.marca = marca;
    }

    public String getModelo() {
        return modelo;
    }

    public void setModelo(String modelo) {
        this.modelo = modelo;
    }
}
