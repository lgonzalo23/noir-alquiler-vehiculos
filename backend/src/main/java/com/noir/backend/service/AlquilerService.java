package com.noir.backend.service;

import com.noir.backend.dto.AlquilerDTO;
import com.noir.backend.model.Alquiler;
import com.noir.backend.model.Reserva;
import com.noir.backend.model.Vehiculo;
import com.noir.backend.repository.AlquilerRepository;
import com.noir.backend.repository.ReservaRepository;
import com.noir.backend.repository.VehiculoRepository;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AlquilerService {

    private final AlquilerRepository alquilerRepository;
    private final ReservaRepository reservaRepository;
    private final VehiculoRepository vehiculoRepository;

    public AlquilerService(AlquilerRepository alquilerRepository, ReservaRepository reservaRepository,
            VehiculoRepository vehiculoRepository) {

        this.alquilerRepository = alquilerRepository;
        this.reservaRepository = reservaRepository;
        this.vehiculoRepository = vehiculoRepository;
    }

    public List<AlquilerDTO> listar() {
        return alquilerRepository.findAll().stream().map(this::convertirADTO).toList();
    }

    public Optional<AlquilerDTO> buscarPorId(Long id) {
        return alquilerRepository.findById(id).map(this::convertirADTO);
    }

    public List<AlquilerDTO> buscarPorEstado(String estado) {
        return alquilerRepository.findByEstado(estado).stream().map(this::convertirADTO).toList();
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public AlquilerDTO guardar(Alquiler alquiler) {
        if (alquiler.getReserva() == null || alquiler.getReserva().getId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Indica la reserva.");
        }

        Reserva reserva = reservaRepository.bloquearPorId(alquiler.getReserva().getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Reserva no encontrada."));

        if (!"CONFIRMADA".equals(reserva.getEstado())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "La reserva debe estar confirmada.");
        }

        if (alquilerRepository.findByReservaId(reserva.getId()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "La reserva ya tiene un alquiler asociado.");
        }

        LocalDate entrega = alquiler.getFechaEntrega();
        if (entrega == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Indica la fecha de entrega.");
        }
        if (entrega.isBefore(reserva.getFechaInicio()) || !entrega.isBefore(reserva.getFechaFin())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "La fecha de entrega no corresponde al periodo reservado.");
        }
        if (entrega.isAfter(hoy())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La fecha de entrega no puede ser futura.");
        }

        alquiler.setId(null);
        alquiler.setReserva(reserva);
        alquiler.setFechaDevolucion(null);
        alquiler.setEstado("ACTIVO");

        Vehiculo unidad = vehiculoRepository.bloquearPorId(reserva.getVehiculo().getId()).orElseThrow();
        if (!"DISPONIBLE".equals(unidad.getEstado())
                || alquilerRepository.existsByReservaVehiculoIdAndEstado(unidad.getId(), "ACTIVO")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "La unidad no está disponible para la entrega.");
        }
        unidad.setEstado("ALQUILADO");

        Alquiler guardado = alquilerRepository.save(alquiler);

        return convertirADTO(guardado);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public AlquilerDTO finalizar(Long id, LocalDate fechaDevolucion) {
        Alquiler alquiler = alquilerRepository.bloquearPorId(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Alquiler no encontrado."));

        if (!"ACTIVO".equals(alquiler.getEstado())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El alquiler debe estar activo.");
        }

        if (fechaDevolucion == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Indica la fecha de devolución.");
        }

        if (fechaDevolucion.isBefore(alquiler.getFechaEntrega())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "La fecha de devolución no puede ser anterior a la entrega.");
        }

        if (fechaDevolucion.isAfter(hoy())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La fecha de devolución no puede ser futura.");
        }

        Vehiculo unidad = vehiculoRepository.bloquearPorId(alquiler.getReserva().getVehiculo().getId()).orElseThrow();
        unidad.setEstado("DISPONIBLE");
        alquiler.setFechaDevolucion(fechaDevolucion);
        alquiler.setEstado("FINALIZADO");

        Alquiler finalizado = alquilerRepository.save(alquiler);

        return convertirADTO(finalizado);
    }

    public void eliminar(Long id) {
        if (!alquilerRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Alquiler no encontrado.");
        }
        throw new ResponseStatusException(HttpStatus.CONFLICT, "Los alquileres se conservan en el historial.");
    }

    private LocalDate hoy() {
        return LocalDate.now(ZoneId.of("America/Lima"));
    }

    private AlquilerDTO convertirADTO(Alquiler alquiler) {
        AlquilerDTO dto = new AlquilerDTO();

        dto.setId(alquiler.getId());

        dto.setReservaId(alquiler.getReserva().getId());

        dto.setUsuarioNombre(alquiler.getReserva().getUsuario().getNombres() + " "
                + alquiler.getReserva().getUsuario().getApellidos());

        dto.setVehiculoMarca(alquiler.getReserva().getVehiculo().getModeloVehiculo().getMarca());

        dto.setVehiculoModelo(alquiler.getReserva().getVehiculo().getModeloVehiculo().getModelo());

        dto.setFechaEntrega(alquiler.getFechaEntrega());

        dto.setFechaDevolucion(alquiler.getFechaDevolucion());

        dto.setEstado(alquiler.getEstado());

        return dto;
    }
}
