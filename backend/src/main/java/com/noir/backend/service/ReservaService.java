package com.noir.backend.service;

import com.noir.backend.dto.ReservaDTO;
import com.noir.backend.dto.ReservaRequestDTO;
import com.noir.backend.model.ModeloVehiculo;
import com.noir.backend.model.Reserva;
import com.noir.backend.model.Usuario;
import com.noir.backend.model.Vehiculo;
import com.noir.backend.repository.AlquilerRepository;
import com.noir.backend.repository.ModeloVehiculoRepository;
import com.noir.backend.repository.ReservaRepository;
import com.noir.backend.repository.UsuarioRepository;
import com.noir.backend.repository.VehiculoRepository;

import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
public class ReservaService {
    private final ReservaRepository reservas;
    private final UsuarioRepository usuarios;
    private final VehiculoRepository unidades;
    private final ModeloVehiculoRepository modelos;
    private final AlquilerRepository alquileres;

    public ReservaService(ReservaRepository reservas, UsuarioRepository usuarios, VehiculoRepository unidades,
            ModeloVehiculoRepository modelos, AlquilerRepository alquileres) {
        this.reservas = reservas;
        this.usuarios = usuarios;
        this.unidades = unidades;
        this.modelos = modelos;
        this.alquileres = alquileres;
    }

    public List<ReservaDTO> listar() {
        return convertirListaADTO(reservas.findAll());
    }

    public Optional<ReservaDTO> buscarPorId(Long id, String correo, boolean admin) {
        return reservas.findById(id).map(reserva -> {
            comprobarTitular(reserva, correo, admin);
            return convertirADTO(reserva);
        });
    }

    public List<ReservaDTO> buscarPorUsuario(Long usuarioId, String correo, boolean admin) {
        if (!admin && !usuarioId.equals(usuarios.findByCorreo(correo).orElseThrow().getId())) {
            throw new AccessDeniedException("Solo puedes consultar tus reservas.");
        }
        return convertirListaADTO(reservas.findByUsuarioId(usuarioId));
    }

    public List<ReservaDTO> buscarPorVehiculo(Long id) {
        return convertirListaADTO(reservas.findByVehiculoId(id));
    }

    public List<ReservaDTO> buscarPorEstado(String estado) {
        return convertirListaADTO(reservas.findByEstado(estado));
    }

    @Transactional
    public void vencerPendientes() {
        reservas.vencerPendientes(hoy());
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ReservaDTO guardar(String correo, ReservaRequestDTO datos) {
        validarFechas(datos.getFechaInicio(), datos.getFechaFin());
        if (datos.getModeloVehiculoId() == null) {
            throw invalida("Selecciona un modelo.");
        }
        if (!modelos.existsById(datos.getModeloVehiculoId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Modelo no encontrado.");
        }
        Vehiculo vehiculo = unidades.findByModeloVehiculoIdOrderByIdAsc(datos.getModeloVehiculoId()).stream()
                .filter(v -> libre(v, datos.getFechaInicio(), datos.getFechaFin(), null)).findFirst()
                .orElseThrow(() -> invalida(
                        "No hay unidades disponibles de este modelo para las fechas seleccionadas."));

        Reserva reserva = new Reserva();
        reserva.setUsuario(usuarios.findByCorreo(correo).orElseThrow());
        reserva.setEstado("PENDIENTE");
        aplicarFechas(reserva, vehiculo, datos.getFechaInicio(), datos.getFechaFin());
        return convertirADTO(reservas.save(reserva));
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ReservaDTO actualizar(Long id, Reserva datos) {
        Reserva reserva = bloquear(id);
        comprobarVencimiento(reserva);
        if (!"PENDIENTE".equals(reserva.getEstado())) {
            throw invalida("Solo puedes editar reservas pendientes.");
        }
        validarFechas(datos.getFechaInicio(), datos.getFechaFin());
        if (datos.getVehiculo() == null || datos.getVehiculo().getId() == null) {
            throw invalida("Selecciona una unidad.");
        }
        Vehiculo unidad = unidades.bloquearPorId(datos.getVehiculo().getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Unidad no encontrada."));
        if (!libre(unidad, datos.getFechaInicio(), datos.getFechaFin(), id)) {
            throw invalida("La unidad ya tiene una reserva activa en esas fechas.");
        }
        if (datos.getUsuario() != null && datos.getUsuario().getId() != null) {
            reserva.setUsuario(usuarios.findById(datos.getUsuario().getId())
                    .orElseThrow(() -> invalida("Usuario no encontrado.")));
        }
        aplicarFechas(reserva, unidad, datos.getFechaInicio(), datos.getFechaFin());
        return convertirADTO(reserva);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ReservaDTO confirmar(Long id) {
        Reserva reserva = bloquear(id);
        comprobarVencimiento(reserva);
        if (!"PENDIENTE".equals(reserva.getEstado())) {
            throw invalida("Solo puedes confirmar reservas pendientes.");
        }
        Vehiculo unidad = unidades.bloquearPorId(reserva.getVehiculo().getId()).orElseThrow();
        if (hayCruce(unidad, reserva.getFechaInicio(), reserva.getFechaFin(), id)) {
            throw invalida("La unidad ya tiene una reserva activa en esas fechas.");
        }
        reserva.setEstado("CONFIRMADA");
        return convertirADTO(reserva);
    }

    @Transactional
    public ReservaDTO cancelar(Long id, String correo, boolean admin) {
        Reserva reserva = bloquear(id);
        comprobarTitular(reserva, correo, admin);
        comprobarVencimiento(reserva);
        if ("CANCELADA".equals(reserva.getEstado())) {
            throw invalida("La reserva ya está cancelada.");
        }
        if (alquileres.findByReservaId(id).isPresent()) {
            throw invalida("La reserva ya tiene un alquiler asociado.");
        }
        reserva.setEstado("CANCELADA");
        return convertirADTO(reserva);
    }

    @Transactional
    public void eliminar(Long id) {
        reservas.delete(bloquear(id));
        reservas.flush();
    }

    private Reserva bloquear(Long id) {
        return reservas.bloquearPorId(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Reserva no encontrada."));
    }

    private boolean libre(Vehiculo v, LocalDate inicio, LocalDate fin, Long excluir) {
        return "DISPONIBLE".equals(v.getEstado())
                && !alquileres.existsByReservaVehiculoIdAndEstado(v.getId(), "ACTIVO")
                && !hayCruce(v, inicio, fin, excluir);
    }

    private boolean hayCruce(Vehiculo unidad, LocalDate inicio, LocalDate fin, Long excluir) {
        return reservas.buscarActivasSuperpuestas(unidad.getId(), inicio, fin, hoy()).stream()
                .anyMatch(id -> !id.equals(excluir));
    }

    private void aplicarFechas(Reserva reserva, Vehiculo unidad, LocalDate inicio, LocalDate fin) {
        reserva.setVehiculo(unidad);
        reserva.setFechaInicio(inicio);
        reserva.setFechaFin(fin);
        reserva.setCostoEstimado(ChronoUnit.DAYS.between(inicio, fin) * unidad.getModeloVehiculo().getPrecioDia());
    }

    private void validarFechas(LocalDate inicio, LocalDate fin) {
        if (inicio == null || fin == null || !fin.isAfter(inicio)) {
            throw invalida("La fecha de fin debe ser posterior a la fecha de inicio.");
        }
        if (inicio.isBefore(hoy())) {
            throw invalida("La fecha de inicio debe ser hoy o posterior.");
        }
    }

    private void comprobarVencimiento(Reserva reserva) {
        if ("VENCIDA".equals(reserva.getEstado())
                || ("PENDIENTE".equals(reserva.getEstado()) && reserva.getFechaInicio().isBefore(hoy()))) {
            throw invalida("La reserva está vencida.");
        }
    }

    private LocalDate hoy() {
        return LocalDate.now(ZoneId.of("America/Lima"));
    }

    private void comprobarTitular(Reserva reserva, String correo, boolean admin) {
        if (!admin && !reserva.getUsuario().getCorreo().equals(correo)) {
            throw new AccessDeniedException("Solo puedes acceder a tus reservas.");
        }
    }

    private ResponseStatusException invalida(String mensaje) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, mensaje);
    }

    private List<ReservaDTO> convertirListaADTO(List<Reserva> lista) {
        return lista.stream().map(this::convertirADTO).toList();
    }

    private ReservaDTO convertirADTO(Reserva reserva) {
        Usuario usuario = reserva.getUsuario();
        Vehiculo vehiculo = reserva.getVehiculo();
        ModeloVehiculo modelo = vehiculo.getModeloVehiculo();
        String nombreUsuario = usuario.getNombres() + " " + usuario.getApellidos();
        return new ReservaDTO(reserva.getId(), usuario.getId(), nombreUsuario, vehiculo.getId(),
                vehiculo.getPlaca(), modelo.getMarca(), modelo.getModelo(), modelo.getId(),
                reserva.getFechaInicio(), reserva.getFechaFin(), reserva.getCostoEstimado(), reserva.getEstado());
    }
}
