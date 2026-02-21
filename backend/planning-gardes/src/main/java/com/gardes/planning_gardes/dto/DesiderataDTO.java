package com.gardes.planning_gardes.dto;

import com.gardes.planning_gardes.model.enums.DispoType;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public class DesiderataDTO {

    @NotNull
    private Long kineId;

    @NotNull
    private LocalDate dateDebut;

    @NotNull
    private LocalDate dateFin;

    @NotNull
    private DispoType disponibilite;

    public Long getKineId() {
        return kineId;
    }

    public void setKineId(Long kineId) {
        this.kineId = kineId;
    }

    public LocalDate getDateDebut() {
        return dateDebut;
    }

    public void setDateDebut(LocalDate dateDebut) {
        this.dateDebut = dateDebut;
    }

    public LocalDate getDateFin() {
        return dateFin;
    }

    public void setDateFin(LocalDate dateFin) {
        this.dateFin = dateFin;
    }

    public DispoType getDisponibilite() {
        return disponibilite;
    }

    public void setDisponibilite(DispoType disponibilite) {
        this.disponibilite = disponibilite;
    }
}