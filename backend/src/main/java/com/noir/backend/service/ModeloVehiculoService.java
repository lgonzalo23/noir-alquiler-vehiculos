package com.noir.backend.service;

import com.noir.backend.dto.ModeloVehiculoDTO;
import com.noir.backend.model.Categoria;
import com.noir.backend.model.ModeloVehiculo;
import com.noir.backend.repository.CategoriaRepository;
import com.noir.backend.repository.ModeloVehiculoRepository;
import com.noir.backend.repository.VehiculoRepository;

import java.util.List;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
public class ModeloVehiculoService {
    private final ModeloVehiculoRepository modelos;
    private final CategoriaRepository categorias;
    private final VehiculoRepository unidades;

    public ModeloVehiculoService(ModeloVehiculoRepository modelos, CategoriaRepository categorias,
            VehiculoRepository unidades) {
        this.modelos = modelos;
        this.categorias = categorias;
        this.unidades = unidades;
    }

    public List<ModeloVehiculoDTO> listar(String marca, String categoria) {
        String filtro = marca == null ? "" : marca.trim().toLowerCase(Locale.ROOT);
        return modelos.findAll().stream()
                .filter(m -> (m.getMarca() + " " + m.getModelo()).toLowerCase(Locale.ROOT).contains(filtro))
                .filter(m -> categoria == null || m.getCategoria().getNombre().equalsIgnoreCase(categoria))
                .map(this::convertirADTO).toList();
    }

    public ModeloVehiculoDTO obtener(Long id) {
        return convertirADTO(buscarModelo(id));
    }

    @Transactional
    public ModeloVehiculoDTO guardar(Long id, ModeloVehiculoDTO datos) {
        if (vacio(datos.getMarca()) || vacio(datos.getModelo()) || vacio(datos.getTransmision()) || datos.getAnio() == null
                || datos.getAnio() < 1900 || datos.getAnio() > 2100 || datos.getCapacidad() == null || datos.getCapacidad() < 1
                || datos.getPrecioDia() == null || !Double.isFinite(datos.getPrecioDia()) || datos.getPrecioDia() <= 0
                || datos.getCategoriaId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Completa los datos válidos del modelo.");
        }
        Categoria categoria = categorias.findById(datos.getCategoriaId()).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Categoría no encontrada."));
        ModeloVehiculo modelo = id == null ? new ModeloVehiculo() : buscarModelo(id);
        modelo.setMarca(datos.getMarca().trim());
        modelo.setModelo(datos.getModelo().trim());
        modelo.setAnio(datos.getAnio());
        modelo.setCapacidad(datos.getCapacidad());
        modelo.setTransmision(datos.getTransmision().trim());
        modelo.setPrecioDia(datos.getPrecioDia());
        modelo.setImagenUrl(datos.getImagenUrl() == null ? "" : datos.getImagenUrl().trim());
        modelo.setCategoria(categoria);
        return convertirADTO(modelos.save(modelo));
    }

    @Transactional
    public void eliminar(Long id) {
        ModeloVehiculo modelo = buscarModelo(id);
        if (unidades.countByModeloVehiculoId(id) > 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El modelo tiene unidades asociadas.");
        }
        modelos.delete(modelo);
        modelos.flush();
    }

    private ModeloVehiculo buscarModelo(Long id) {
        return modelos.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Modelo no encontrado."));
    }

    private ModeloVehiculoDTO convertirADTO(ModeloVehiculo modelo) {
        return new ModeloVehiculoDTO(modelo.getId(), modelo.getMarca(), modelo.getModelo(), modelo.getAnio(),
                modelo.getCapacidad(),
                modelo.getTransmision(), modelo.getPrecioDia(), modelo.getImagenUrl(),
                modelo.getCategoria().getId(),
                modelo.getCategoria().getNombre(), unidades.countByModeloVehiculoId(modelo.getId()));
    }

    private boolean vacio(String texto) {
        return texto == null || texto.isBlank();
    }
}
