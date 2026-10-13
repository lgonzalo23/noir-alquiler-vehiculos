package com.noir.backend.service;

import com.noir.backend.dto.ReservaDTO;
import com.noir.backend.model.Reserva;
import com.noir.backend.model.Usuario;
import com.noir.backend.model.Vehiculo;
import com.noir.backend.repository.ReservaRepository;
import com.noir.backend.repository.UsuarioRepository;
import com.noir.backend.repository.VehiculoRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ReservaService {

    private final ReservaRepository reservaRepository;
    private final UsuarioRepository usuarioRepository;
    private final VehiculoRepository vehiculoRepository;

    public ReservaService(
            ReservaRepository reservaRepository,
            UsuarioRepository usuarioRepository,
            VehiculoRepository vehiculoRepository) {

        this.reservaRepository = reservaRepository;
        this.usuarioRepository = usuarioRepository;
        this.vehiculoRepository = vehiculoRepository;
    }

    public List<ReservaDTO> listar() {
        return reservaRepository.findAll()
                .stream()
                .map(this::convertirADTO)
                .toList();
    }

    public Optional<ReservaDTO> buscarPorId(Long id) {
        return reservaRepository.findById(id)
                .map(this::convertirADTO);
    }

    public List<ReservaDTO> buscarPorUsuario(Long usuarioId) {
        return reservaRepository.findByUsuarioId(usuarioId)
                .stream()
                .map(this::convertirADTO)
                .toList();
    }

    public List<ReservaDTO> buscarPorVehiculo(Long vehiculoId) {
        return reservaRepository.findByVehiculoId(vehiculoId)
                .stream()
                .map(this::convertirADTO)
                .toList();
    }

    public List<ReservaDTO> buscarPorEstado(String estado) {
        return reservaRepository.findByEstado(estado)
                .stream()
                .map(this::convertirADTO)
                .toList();
    }

    public ReservaDTO guardar(Reserva reserva) {

        Usuario usuario = usuarioRepository
                .findById(reserva.getUsuario().getId())
                .orElseThrow();

        Vehiculo vehiculo = vehiculoRepository
                .findById(reserva.getVehiculo().getId())
                .orElseThrow();

        if (!reserva.getFechaFin().isAfter(reserva.getFechaInicio())) {
            throw new RuntimeException(
                    "La fecha de fin debe ser posterior a la fecha de inicio");
        }

        long dias = reserva.getFechaFin().toEpochDay()
                - reserva.getFechaInicio().toEpochDay();

        double costo = dias * vehiculo.getPrecioDia();

        reserva.setUsuario(usuario);
        reserva.setVehiculo(vehiculo);
        reserva.setCostoEstimado(costo);
        reserva.setEstado("PENDIENTE");

        Reserva guardada = reservaRepository.save(reserva);

        return convertirADTO(guardada);
    }

    public ReservaDTO actualizar(Long id, Reserva reserva) {

        Reserva existente = reservaRepository
                .findById(id)
                .orElseThrow();

        Usuario usuario = usuarioRepository
                .findById(reserva.getUsuario().getId())
                .orElseThrow();

        Vehiculo vehiculo = vehiculoRepository
                .findById(reserva.getVehiculo().getId())
                .orElseThrow();

        if (!reserva.getFechaFin().isAfter(reserva.getFechaInicio())) {
            throw new RuntimeException(
                    "La fecha de fin debe ser posterior a la fecha de inicio");
        }

        long dias = reserva.getFechaFin().toEpochDay()
                - reserva.getFechaInicio().toEpochDay();

        double costo = dias * vehiculo.getPrecioDia();

        existente.setUsuario(usuario);
        existente.setVehiculo(vehiculo);
        existente.setFechaInicio(reserva.getFechaInicio());
        existente.setFechaFin(reserva.getFechaFin());
        existente.setCostoEstimado(costo);

        Reserva actualizada = reservaRepository.save(existente);

        return convertirADTO(actualizada);
    }

    public ReservaDTO confirmar(Long id) {

        Reserva reserva = reservaRepository
                .findById(id)
                .orElseThrow();

        if ("CANCELADA".equals(reserva.getEstado())) {
            throw new RuntimeException(
                    "Una reserva cancelada no puede ser confirmada");
        }

        List<Reserva> conflictos = reservaRepository.buscarReservasConfirmadasEnPeriodo(
                reserva.getVehiculo().getId(),
                reserva.getFechaInicio(),
                reserva.getFechaFin());

        boolean existeConflicto = conflictos.stream()
                .anyMatch(r -> !r.getId().equals(reserva.getId()));

        if (existeConflicto) {
            throw new RuntimeException(
                    "El vehículo ya tiene una reserva confirmada en ese periodo");
        }

        reserva.setEstado("CONFIRMADA");

        Reserva confirmada = reservaRepository.save(reserva);

        return convertirADTO(confirmada);
    }

    public ReservaDTO cancelar(Long id) {

        Reserva reserva = reservaRepository
                .findById(id)
                .orElseThrow();

        if ("CANCELADA".equals(reserva.getEstado())) {
            throw new RuntimeException(
                    "La reserva ya se encuentra cancelada");
        }

        reserva.setEstado("CANCELADA");

        Reserva cancelada = reservaRepository.save(reserva);

        return convertirADTO(cancelada);
    }

    public void eliminar(Long id) {
        reservaRepository.deleteById(id);
    }

    private ReservaDTO convertirADTO(Reserva reserva) {

        ReservaDTO dto = new ReservaDTO();

        dto.setId(reserva.getId());

        dto.setUsuarioId(reserva.getUsuario().getId());
        dto.setUsuarioNombre(
                reserva.getUsuario().getNombres()
                        + " "
                        + reserva.getUsuario().getApellidos());

        dto.setVehiculoId(reserva.getVehiculo().getId());
        dto.setVehiculoMarca(reserva.getVehiculo().getMarca());
        dto.setVehiculoModelo(reserva.getVehiculo().getModelo());

        dto.setFechaInicio(reserva.getFechaInicio());
        dto.setFechaFin(reserva.getFechaFin());

        dto.setCostoEstimado(reserva.getCostoEstimado());
        dto.setEstado(reserva.getEstado());

        return dto;
    }
}