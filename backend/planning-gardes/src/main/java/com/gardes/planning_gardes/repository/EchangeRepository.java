package com.gardes.planning_gardes.repository;

import com.gardes.planning_gardes.model.entity.Echange;
import com.gardes.planning_gardes.model.enums.StatutEchange;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EchangeRepository extends JpaRepository<Echange, Long> {
    List<Echange> findByStatut(StatutEchange statut);
}
