package com.gardes.planning_gardes.model.entity;

import com.gardes.planning_gardes.model.enums.StatutPlanning;
import jakarta.persistence.*;

import java.util.List;

@Entity
@Table(name = "gardes")
public class Garde {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    private Weekend weekend;

    @ManyToMany
    private List<Kine> kinesDeGarde;

    @ManyToOne
    private Kine kineReserve;

    @Enumerated(EnumType.STRING)
    private StatutPlanning statut;

    public Long getId() {
        return id;
    }

    public Weekend getWeekend() {
        return weekend;
    }

    public void setWeekend(Weekend weekend) {
        this.weekend = weekend;
    }

    public List<Kine> getKinesDeGarde() {
        return kinesDeGarde;
    }

    public void setKinesDeGarde(List<Kine> kinesDeGarde) {
        this.kinesDeGarde = kinesDeGarde;
    }

    public Kine getKineReserve() {
        return kineReserve;
    }

    public void setKineReserve(Kine reserve) {
        this.kineReserve = reserve;
    }

    public StatutPlanning getStatut() {
        return statut;
    }

    public void setStatut(StatutPlanning statutPlanning) {
        this.statut = statutPlanning;
    }
}
