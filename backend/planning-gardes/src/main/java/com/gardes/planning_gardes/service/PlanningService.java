package com.gardes.planning_gardes.service;

import com.gardes.planning_gardes.model.entity.Garde;

import java.util.List;

public interface PlanningService {

    List<Garde> genererPlanning(int annee);

    List<Garde> consulterPlanning();

    void validerPlanning();

    boolean existsPlanningForYear(int annee);

    void supprimerPlanning(int annee);
}
