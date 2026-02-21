// src/main/java/com/gardes/planning_gardes/repository/KineRepository.java
package com.gardes.planning_gardes.repository;

import com.gardes.planning_gardes.model.entity.Kine;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface KineRepository extends JpaRepository<Kine, Long> {

    List<Kine> findAllByOrderByNombreWEAttribuesAsc();

    Optional<Kine> findByEmail(String email);

    Optional<Kine> findByEmailAndMotDePasse(String email, String motDePasse);

}
