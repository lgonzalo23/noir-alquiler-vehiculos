package com.noir.backend;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.noir.backend.dto.AlquilerDTO;
import com.noir.backend.dto.ReservaDTO;
import com.noir.backend.dto.ReservaRequestDTO;
import com.noir.backend.dto.VehiculoDTO;
import com.noir.backend.model.Alquiler;
import com.noir.backend.model.Categoria;
import com.noir.backend.model.ModeloVehiculo;
import com.noir.backend.model.Reserva;
import com.noir.backend.model.Usuario;
import com.noir.backend.model.Vehiculo;
import com.noir.backend.repository.CategoriaRepository;
import com.noir.backend.repository.ModeloVehiculoRepository;
import com.noir.backend.repository.ReservaRepository;
import com.noir.backend.repository.UsuarioRepository;
import com.noir.backend.repository.VehiculoRepository;
import com.noir.backend.service.AlquilerService;
import com.noir.backend.service.ReservaService;
import com.noir.backend.service.VehiculoService;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;

import jakarta.persistence.EntityManager;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@ActiveProfiles("test")
@SpringBootTest
@Transactional
class ReservaFlotaTests {
    @Autowired
    private ReservaService reservas;
    @Autowired
    private ModeloVehiculoRepository modelos;
    @Autowired
    private VehiculoRepository unidades;
    @Autowired
    private CategoriaRepository categorias;

    @Autowired
    private AlquilerService alquileres;
    @Autowired
    private VehiculoService vehiculos;
    @Autowired
    private ReservaRepository registrosReserva;
    @Autowired
    private UsuarioRepository usuarios;

    @Autowired
    private EntityManager entityManager;

    private Usuario cliente;
    private Categoria categoria;

    @BeforeEach
    void prepararDatos() {
        Usuario usuario = new Usuario();
        usuario.setCorreo("flota-" + UUID.randomUUID() + "@noir.test");
        usuario.setNombres("Cliente");
        usuario.setApellidos("Prueba");
        usuario.setRol("USER");
        usuario.setEstado(true);
        cliente = usuarios.save(usuario);

        Categoria datos = new Categoria();
        datos.setNombre("Flota de prueba " + UUID.randomUUID());
        categoria = categorias.save(datos);
    }

    @Test
    void venceSoloPendientesAnterioresAHoyYLiberanFechas() {
        ModeloVehiculo modelo = new ModeloVehiculo();
        modelo.setMarca("Noir");
        modelo.setModelo("Prueba de vencimiento");
        modelo.setPrecioDia(100.0);
        modelo.setCategoria(categoria);
        modelos.saveAndFlush(modelo);

        VehiculoDTO unidad = vehiculos.guardar(null,
                new VehiculoDTO(null, UUID.randomUUID().toString(), null, modelo.getId(), null, null));
        LocalDate hoy = LocalDate.now(ZoneId.of("America/Lima"));
        Reserva vieja = registrarReserva(unidad, hoy.minusDays(2), hoy.plusDays(2), "PENDIENTE");
        Reserva deHoy = registrarReserva(unidad, hoy, hoy.plusDays(1), "PENDIENTE");
        Reserva futura = registrarReserva(unidad, hoy.plusDays(10), hoy.plusDays(11), "PENDIENTE");
        Reserva confirmada = registrarReserva(unidad, hoy.minusDays(8), hoy.minusDays(7), "CONFIRMADA");
        Reserva cancelada = registrarReserva(unidad, hoy.minusDays(6), hoy.minusDays(5), "CANCELADA");

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> reservas.confirmar(vieja.getId()));
        assertEquals("La reserva está vencida.", error.getReason());

        reservas.vencerPendientes();
        reservas.vencerPendientes();
        entityManager.clear();
        assertEquals("VENCIDA", registrosReserva.findById(vieja.getId()).orElseThrow().getEstado());
        assertEquals("PENDIENTE", registrosReserva.findById(deHoy.getId()).orElseThrow().getEstado());
        assertEquals("PENDIENTE", registrosReserva.findById(futura.getId()).orElseThrow().getEstado());
        assertEquals("CONFIRMADA", registrosReserva.findById(confirmada.getId()).orElseThrow().getEstado());
        assertEquals("CANCELADA", registrosReserva.findById(cancelada.getId()).orElseThrow().getEstado());
        assertThrows(ResponseStatusException.class, () -> reservas.confirmar(vieja.getId()));

        ReservaRequestDTO periodo = new ReservaRequestDTO(modelo.getId(), hoy.plusDays(1), hoy.plusDays(2));
        assertEquals(unidad.getId(), reservas.guardar(cliente.getCorreo(), periodo).getVehiculoId());
    }

    @Test
    void controlaEstadoFisicoYFechasDeAlquiler() {
        ModeloVehiculo modelo = new ModeloVehiculo();
        modelo.setMarca("Noir");
        modelo.setModelo("Prueba de entregas");
        modelo.setPrecioDia(175.0);
        modelo.setCategoria(categoria);
        modelos.saveAndFlush(modelo);

        VehiculoDTO datosUnidad = new VehiculoDTO(null, UUID.randomUUID().toString(), null, modelo.getId(), null,
                null);
        VehiculoDTO unidad = vehiculos.guardar(null, datosUnidad);
        assertEquals("DISPONIBLE", unidad.getEstado());

        LocalDate hoy = LocalDate.now(ZoneId.of("America/Lima"));
        Reserva primera = registrarReserva(unidad, hoy.minusDays(5), hoy.minusDays(3), "PENDIENTE");
        Reserva segunda = registrarReserva(unidad, hoy.minusDays(2), hoy.plusDays(2), "CONFIRMADA");

        Alquiler entrega = new Alquiler();
        entrega.setReserva(primera);
        entrega.setFechaEntrega(primera.getFechaInicio());
        assertThrows(ResponseStatusException.class, () -> alquileres.guardar(entrega));

        primera.setEstado("CONFIRMADA");
        entrega.setFechaEntrega(null);
        assertThrows(ResponseStatusException.class, () -> alquileres.guardar(entrega));
        entrega.setFechaEntrega(primera.getFechaInicio().minusDays(1));
        assertThrows(ResponseStatusException.class, () -> alquileres.guardar(entrega));
        entrega.setFechaEntrega(primera.getFechaFin());
        assertThrows(ResponseStatusException.class, () -> alquileres.guardar(entrega));

        entrega.setReserva(segunda);
        entrega.setFechaEntrega(hoy.plusDays(1));
        assertThrows(ResponseStatusException.class, () -> alquileres.guardar(entrega));
        entrega.setReserva(primera);
        entrega.setFechaEntrega(primera.getFechaInicio());
        AlquilerDTO alquiler = alquileres.guardar(entrega);
        assertEquals("ACTIVO", alquiler.getEstado());
        assertEquals("ALQUILADO", vehiculos.buscarPorId(unidad.getId()).getEstado());

        datosUnidad.setEstado("DISPONIBLE");
        assertThrows(ResponseStatusException.class, () -> vehiculos.guardar(unidad.getId(), datosUnidad));
        assertThrows(ResponseStatusException.class, () -> alquileres.guardar(entrega));
        Alquiler otraEntrega = new Alquiler();
        otraEntrega.setReserva(segunda);
        otraEntrega.setFechaEntrega(hoy);
        assertThrows(ResponseStatusException.class, () -> alquileres.guardar(otraEntrega));

        ReservaRequestDTO periodoLibre = new ReservaRequestDTO(modelo.getId(), hoy.plusDays(3), hoy.plusDays(4));
        assertThrows(ResponseStatusException.class, () -> reservas.guardar(cliente.getCorreo(), periodoLibre));
        assertThrows(ResponseStatusException.class, () -> alquileres.eliminar(alquiler.getId()));
        assertThrows(ResponseStatusException.class, () -> alquileres.finalizar(alquiler.getId(), null));
        assertThrows(ResponseStatusException.class,
                () -> alquileres.finalizar(alquiler.getId(), primera.getFechaInicio().minusDays(1)));
        assertThrows(ResponseStatusException.class, () -> alquileres.finalizar(alquiler.getId(), hoy.plusDays(1)));

        AlquilerDTO finalizado = alquileres.finalizar(alquiler.getId(), hoy);
        assertEquals("FINALIZADO", finalizado.getEstado());
        assertEquals(hoy, finalizado.getFechaDevolucion());
        assertEquals("DISPONIBLE", vehiculos.buscarPorId(unidad.getId()).getEstado());
        assertThrows(ResponseStatusException.class, () -> alquileres.finalizar(alquiler.getId(), hoy));
        assertThrows(ResponseStatusException.class, () -> alquileres.eliminar(alquiler.getId()));
        assertEquals(unidad.getId(), reservas.guardar(cliente.getCorreo(), periodoLibre).getVehiculoId());
    }

    private Reserva registrarReserva(VehiculoDTO unidad, LocalDate inicio, LocalDate fin, String estado) {
        Reserva reserva = new Reserva();
        reserva.setVehiculo(unidades.findById(unidad.getId()).orElseThrow());
        reserva.setUsuario(cliente);
        reserva.setFechaInicio(inicio);
        reserva.setFechaFin(fin);
        reserva.setEstado(estado);
        return registrosReserva.saveAndFlush(reserva);
    }

    @Test
    void asignaUnidadesEnOrdenYLiberaElPeriodoAlCancelar() {
        ModeloVehiculo modelo = new ModeloVehiculo();
        modelo.setMarca("Noir");
        modelo.setModelo("Prueba de flota");
        modelo.setPrecioDia(175.0);
        modelo.setCategoria(categoria);
        modelos.saveAndFlush(modelo);

        String prefijo = UUID.randomUUID().toString();
        List<String> placas = List.of(prefijo + "-1", prefijo + "-2", prefijo + "-3");
        for (String placa : placas) {
            Vehiculo unidad = new Vehiculo();
            unidad.setModeloVehiculo(modelo);
            unidad.setPlaca(placa);
            unidad.setEstado("DISPONIBLE");
            unidades.save(unidad);
        }
        unidades.flush();

        LocalDate inicio = LocalDate.now(ZoneId.of("America/Lima")).plusDays(10);
        LocalDate fin = inicio.plusDays(3);
        ReservaRequestDTO periodo = new ReservaRequestDTO(modelo.getId(), inicio, fin);
        ReservaDTO primera = reservas.guardar(cliente.getCorreo(), periodo);
        ReservaDTO segunda = reservas.guardar(cliente.getCorreo(), periodo);
        assertEquals(placas.get(0), primera.getVehiculoPlaca());
        assertEquals(placas.get(1), segunda.getVehiculoPlaca());
        assertEquals(525.0, segunda.getCostoEstimado());
        assertEquals("CONFIRMADA", reservas.confirmar(segunda.getId()).getEstado());
        assertEquals(placas.get(2), reservas.guardar(cliente.getCorreo(), periodo).getVehiculoPlaca());

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> reservas.guardar(cliente.getCorreo(), periodo));
        assertEquals(HttpStatus.BAD_REQUEST, error.getStatusCode());
        assertEquals("No hay unidades disponibles de este modelo para las fechas seleccionadas.",
                error.getReason());
        ReservaRequestDTO contigua = new ReservaRequestDTO(modelo.getId(), fin, fin.plusDays(1));
        assertEquals(placas.get(0), reservas.guardar(cliente.getCorreo(), contigua).getVehiculoPlaca());

        reservas.cancelar(primera.getId(), cliente.getCorreo(), false);
        assertEquals(placas.get(0), reservas.guardar(cliente.getCorreo(), periodo).getVehiculoPlaca());
        assertEquals("DISPONIBLE", unidades.findById(primera.getVehiculoId()).orElseThrow().getEstado());
    }
}
