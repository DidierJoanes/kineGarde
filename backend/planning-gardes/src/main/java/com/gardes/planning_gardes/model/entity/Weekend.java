// src/main/java/com/gardes/planning_gardes/model/entity/Weekend.java
package com.gardes.planning_gardes.model.entity;

import jakarta.persistence.*;

import java.time.LocalDate;

@Entity
@Table(name = "weekends")
public class Weekend {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDate samedi;
    private LocalDate dimanche;

    private boolean jourFerie;

    public Long getId() {
        return id;
    }

    public LocalDate getSamedi() {
        return samedi;
    }

    public void setSamedi(LocalDate date) {
        this.samedi = date;
    }

    public LocalDate getDimanche() {
        return dimanche;
    }

    public void setDimanche(LocalDate localDate) {
        this.dimanche = localDate;
    }

    public boolean isJourFerie() {
        return jourFerie;
    }

    public void setJourFerie(boolean jourFerie) {
        this.jourFerie = jourFerie;
    }
}
