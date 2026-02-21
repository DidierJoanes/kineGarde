package com.gardes.planning_gardes.service;

import com.gardes.planning_gardes.dto.KineDTO;
import com.gardes.planning_gardes.model.entity.Kine;

import java.util.List;

public interface KineService {
    Kine creerKine(KineDTO dto);
    Kine connecterKine(KineDTO dto);
    Kine connecterParEmailEtMotDePasse(String email, String motDePasse);
    List<Kine> listerKines();
    Kine getKineById(Long id);
    void delete(Long id);
}
