package com.gardes.planning_gardes.service;

import com.gardes.planning_gardes.model.entity.Desiderata;

import java.util.List;

public interface DesiderataService {

    Desiderata ajouterDesiderata(Desiderata desiderata);

    List<Desiderata> getDesiderataByKine(Long kineId);

    void delete(Long desiderataId);
}
