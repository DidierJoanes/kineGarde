package com.gardes.planning_gardes.model.entity;

import com.gardes.planning_gardes.model.enums.StatutEchange;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "echanges")
public class Echange {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "weekend_id")
    private Weekend weekend;

    @ManyToOne
    @JoinColumn(name = "weekend_cible_id")
    private Weekend weekendCible;

    @ManyToOne
    @JoinColumn(name = "kine_demandeur_id")
    private Kine kineDemandeur;

    @ManyToOne
    @JoinColumn(name = "kine_cible_id")
    private Kine kineCible;

    @Enumerated(EnumType.STRING)
    @Column(name = "statut")
    private StatutEchange statut;

    @Column(name = "date_creation")
    private LocalDateTime dateCreation;

    public Echange() {
        this.dateCreation = LocalDateTime.now();
        this.statut = StatutEchange.EN_ATTENTE;
    }

    public Long getId() {
        return id;
    }

    public Weekend getWeekend() {
        return weekend;
    }

    public void setWeekend(Weekend weekend) {
        this.weekend = weekend;
    }

    public Weekend getWeekendCible() {
        return weekendCible;
    }

    public void setWeekendCible(Weekend weekendCible) {
        this.weekendCible = weekendCible;
    }

    public Kine getKineDemandeur() {
        return kineDemandeur;
    }

    public void setKineDemandeur(Kine kineDemandeur) {
        this.kineDemandeur = kineDemandeur;
    }

    public Kine getKineCible() {
        return kineCible;
    }

    public void setKineCible(Kine kineCible) {
        this.kineCible = kineCible;
    }

    public StatutEchange getStatut() {
        return statut;
    }

    public void setStatut(StatutEchange statut) {
        this.statut = statut;
    }

    public LocalDateTime getDateCreation() {
        return dateCreation;
    }

    public void setDateCreation(LocalDateTime dateCreation) {
        this.dateCreation = dateCreation;
    }
}
