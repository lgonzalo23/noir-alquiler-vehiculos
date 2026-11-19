package com.noir.backend.config;

import com.noir.backend.service.ReservaService;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;

@Configuration
@EnableScheduling
@ConditionalOnProperty(name = "noir.reservas.vencimiento-automatico", matchIfMissing = true)
public class VencimientoReservas {

    private final ReservaService reservas;

    public VencimientoReservas(ReservaService reservas) {
        this.reservas = reservas;
    }

    @EventListener(ApplicationReadyEvent.class)
    @Scheduled(cron = "0 0 0 * * *", zone = "America/Lima")
    public void actualizar() {
        reservas.vencerPendientes();
    }
}
