package com.gardes.planning_gardes.service;

import com.gardes.planning_gardes.model.entity.Echange;
import com.gardes.planning_gardes.model.enums.StatutEchange;

import java.util.List;

public interface EchangeService {
    Echange create(Echange echange);
    List<Echange> listAll();
    List<Echange> listByStatut(StatutEchange statut);
    Echange updateStatut(Long id, StatutEchange statut);
    void refuserTousLesEchangesEnAttente();
}
