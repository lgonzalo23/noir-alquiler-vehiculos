package com.noir.backend.dto;

public class ModeloVehiculoDTO {

    private Long id;
    private String marca;
    private String modelo;
    private Integer anio;
    private Integer capacidad;
    private String transmision;
    private Double precioDia;
    private String imagenUrl;
    private Long categoriaId;
    private String categoriaNombre;
    private Long cantidadUnidades;

    public ModeloVehiculoDTO() {
    }

    public ModeloVehiculoDTO(Long id, String marca, String modelo, Integer anio, Integer capacidad,
            String transmision, Double precioDia, String imagenUrl, Long categoriaId, String categoriaNombre,
            Long cantidadUnidades) {
        this.id = id;
        this.marca = marca;
        this.modelo = modelo;
        this.anio = anio;
        this.capacidad = capacidad;
        this.transmision = transmision;
        this.precioDia = precioDia;
        this.imagenUrl = imagenUrl;
        this.categoriaId = categoriaId;
        this.categoriaNombre = categoriaNombre;
        this.cantidadUnidades = cantidadUnidades;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public Integer getAnio() {
        return anio;
    }

    public void setAnio(Integer anio) {
        this.anio = anio;
    }

    public Integer getCapacidad() {
        return capacidad;
    }

    public void setCapacidad(Integer capacidad) {
        this.capacidad = capacidad;
    }

    public String getTransmision() {
        return transmision;
    }

    public void setTransmision(String transmision) {
        this.transmision = transmision;
    }

    public Double getPrecioDia() {
        return precioDia;
    }

    public void setPrecioDia(Double precioDia) {
        this.precioDia = precioDia;
    }

    public String getImagenUrl() {
        return imagenUrl;
    }

    public void setImagenUrl(String imagenUrl) {
        this.imagenUrl = imagenUrl;
    }

    public Long getCategoriaId() {
        return categoriaId;
    }

    public void setCategoriaId(Long categoriaId) {
        this.categoriaId = categoriaId;
    }

    public String getCategoriaNombre() {
        return categoriaNombre;
    }

    public void setCategoriaNombre(String categoriaNombre) {
        this.categoriaNombre = categoriaNombre;
    }

    public Long getCantidadUnidades() {
        return cantidadUnidades;
    }

    public void setCantidadUnidades(Long cantidadUnidades) {
        this.cantidadUnidades = cantidadUnidades;
    }
}
