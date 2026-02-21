// src/main/java/com/gardes/planning_gardes/model/entity/Desiderata.java
package com.gardes.planning_gardes.model.entity;

import com.gardes.planning_gardes.model.enums.DispoType;
import jakarta.persistence.*;

import java.time.LocalDate;

@Entity
@Table(name = "desideratas")
public class Desiderata {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    private Kine kine;

    private LocalDate dateDebut;
    private LocalDate dateFin;

    @Enumerated(EnumType.STRING)
    private DispoType disponibilite;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Kine getKine() {
        return kine;
    }

    public void setKine(Kine kine) {
        this.kine = kine;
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
