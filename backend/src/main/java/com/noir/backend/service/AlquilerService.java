package com.noir.backend.service;

import com.noir.backend.dto.AlquilerDTO;
import com.noir.backend.model.Alquiler;
import com.noir.backend.model.Reserva;
import com.noir.backend.repository.AlquilerRepository;
import com.noir.backend.repository.ReservaRepository;
import com.noir.backend.repository.VehiculoRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class AlquilerService {

    private final AlquilerRepository alquilerRepository;
    private final ReservaRepository reservaRepository;
    private final VehiculoRepository vehiculoRepository;

    public AlquilerService(
            AlquilerRepository alquilerRepository,
            ReservaRepository reservaRepository,
            VehiculoRepository vehiculoRepository) {

        this.alquilerRepository = alquilerRepository;
        this.reservaRepository = reservaRepository;
        this.vehiculoRepository = vehiculoRepository;
    }

    public List<AlquilerDTO> listar() {
        return alquilerRepository.findAll()
                .stream()
                .map(this::convertirADTO)
                .toList();
    }

    public Optional<AlquilerDTO> buscarPorId(Long id) {
        return alquilerRepository.findById(id)
                .map(this::convertirADTO);
    }

    public List<AlquilerDTO> buscarPorEstado(String estado) {
        return alquilerRepository.findByEstado(estado)
                .stream()
                .map(this::convertirADTO)
                .toList();
    }

    public AlquilerDTO guardar(Alquiler alquiler) {

        Reserva reserva = reservaRepository
                .findById(alquiler.getReserva().getId())
                .orElseThrow();

        if (!"CONFIRMADA".equals(reserva.getEstado())) {
            throw new RuntimeException(
                    "La reserva debe estar confirmada");
        }

        if (alquilerRepository.findByReservaId(reserva.getId()).isPresent()) {
            throw new RuntimeException(
                    "La reserva ya tiene un alquiler asociado");
        }

        if (alquiler.getFechaEntrega() == null) {
            throw new RuntimeException(
                    "Debe indicar la fecha de entrega");
        }

        alquiler.setReserva(reserva);
        alquiler.setFechaDevolucion(null);
        alquiler.setEstado("ACTIVO");

        reserva.getVehiculo().setEstado("ALQUILADO");

        vehiculoRepository.save(reserva.getVehiculo());

        Alquiler guardado = alquilerRepository.save(alquiler);

        return convertirADTO(guardado);
    }

    public AlquilerDTO finalizar(Long id, LocalDate fechaDevolucion) {

        Alquiler alquiler = alquilerRepository
                .findById(id)
                .orElseThrow();

        if ("FINALIZADO".equals(alquiler.getEstado())) {
            throw new RuntimeException(
                    "El alquiler ya se encuentra finalizado");
        }

        if (fechaDevolucion == null) {
            throw new RuntimeException(
                    "Debe indicar la fecha de devolución");
        }

        if (fechaDevolucion.isBefore(alquiler.getFechaEntrega())) {
            throw new RuntimeException(
                    "La fecha de devolución no puede ser anterior a la fecha de entrega");
        }

        alquiler.setFechaDevolucion(fechaDevolucion);
        alquiler.setEstado("FINALIZADO");

        alquiler.getReserva()
                .getVehiculo()
                .setEstado("DISPONIBLE");

        vehiculoRepository.save(
                alquiler.getReserva().getVehiculo());

        Alquiler finalizado = alquilerRepository.save(alquiler);

        return convertirADTO(finalizado);
    }

    public void eliminar(Long id) {
        alquilerRepository.deleteById(id);
    }

    private AlquilerDTO convertirADTO(Alquiler alquiler) {

        AlquilerDTO dto = new AlquilerDTO();

        dto.setId(alquiler.getId());

        dto.setReservaId(
                alquiler.getReserva().getId());

        dto.setUsuarioNombre(
                alquiler.getReserva().getUsuario().getNombres()
                        + " "
                        + alquiler.getReserva().getUsuario().getApellidos());

        dto.setVehiculoMarca(
                alquiler.getReserva().getVehiculo().getMarca());

        dto.setVehiculoModelo(
                alquiler.getReserva().getVehiculo().getModelo());

        dto.setFechaEntrega(
                alquiler.getFechaEntrega());

        dto.setFechaDevolucion(
                alquiler.getFechaDevolucion());

        dto.setEstado(
                alquiler.getEstado());

        return dto;
    }
}