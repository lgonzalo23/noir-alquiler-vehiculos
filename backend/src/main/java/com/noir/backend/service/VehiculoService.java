package com.noir.backend.service;

import com.noir.backend.dto.VehiculoDTO;
import com.noir.backend.model.ModeloVehiculo;
import com.noir.backend.model.Vehiculo;
import com.noir.backend.repository.ModeloVehiculoRepository;
import com.noir.backend.repository.ReservaRepository;
import com.noir.backend.repository.VehiculoRepository;

import java.util.List;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
public class VehiculoService {
    private final VehiculoRepository unidades;
    private final ModeloVehiculoRepository modelos;
    private final ReservaRepository reservas;

    public VehiculoService(VehiculoRepository unidades, ModeloVehiculoRepository modelos,
            ReservaRepository reservas) {
        this.unidades = unidades;
        this.modelos = modelos;
        this.reservas = reservas;
    }

    public List<VehiculoDTO> listar() {
        return unidades.findAll().stream().map(this::convertirADTO).toList();
    }

    public List<VehiculoDTO> buscarPorMarca(String nombre) {
        return unidades.findByModeloVehiculoMarcaContainingIgnoreCase(nombre).stream().map(this::convertirADTO).toList();
    }

    public List<VehiculoDTO> buscarPorCategoria(String nombre) {
        return unidades.findByModeloVehiculoCategoriaNombreIgnoreCase(nombre).stream().map(this::convertirADTO).toList();
    }

    public VehiculoDTO buscarPorId(Long id) {
        return convertirADTO(unidades.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND)));
    }

    @Transactional
    public VehiculoDTO guardar(Long id, VehiculoDTO datos) {
        if (datos.getPlaca() == null || datos.getPlaca().isBlank() || datos.getModeloVehiculoId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Indica la placa y el modelo.");
        }
        ModeloVehiculo modelo = modelos.findById(datos.getModeloVehiculoId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Modelo no encontrado."));
        Vehiculo unidad = id == null ? new Vehiculo()
                : unidades.bloquearPorId(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (id == null) {
            unidad.setEstado("DISPONIBLE");
        }
        if (datos.getEstado() != null && !datos.getEstado().equals(unidad.getEstado())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "El estado físico cambia al registrar la entrega o la devolución.");
        }
        String placa = datos.getPlaca().trim().toUpperCase(Locale.ROOT);
        if (!placa.equals(unidad.getPlaca()) && unidades.existsByPlaca(placa)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe una unidad con esa placa.");
        }
        if (id != null && !unidad.getModeloVehiculo().getId().equals(modelo.getId())
                && reservas.existsByVehiculoId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Una unidad con reservas debe conservar su modelo.");
        }
        unidad.setPlaca(placa);

        unidad.setModeloVehiculo(modelo);
        return convertirADTO(unidades.saveAndFlush(unidad));
    }

    @Transactional
    public void eliminar(Long id) {
        unidades.deleteById(id);
        unidades.flush();
    }

    private VehiculoDTO convertirADTO(Vehiculo vehiculo) {
        ModeloVehiculo modelo = vehiculo.getModeloVehiculo();
        return new VehiculoDTO(vehiculo.getId(), vehiculo.getPlaca(), vehiculo.getEstado(),
                modelo.getId(), modelo.getMarca(), modelo.getModelo());
    }
}
