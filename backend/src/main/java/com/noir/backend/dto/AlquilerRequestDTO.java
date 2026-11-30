package com.noir.backend.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public class AlquilerRequestDTO {

    private ReservaId reserva;

    public ReservaId getReserva() {
        return reserva;
    }

    public void setReserva(ReservaId reserva) {
        this.reserva = reserva;
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class ReservaId {

        private Long id;

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }
    }
}
