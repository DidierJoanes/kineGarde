// src/main/java/com/gardes/planning_gardes/repository/GardeRepository.java
package com.gardes.planning_gardes.repository;

import com.gardes.planning_gardes.model.entity.Garde;
import com.gardes.planning_gardes.model.entity.Weekend;
import com.gardes.planning_gardes.model.enums.StatutPlanning;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface GardeRepository extends JpaRepository<Garde, Long> {

    List<Garde> findByWeekend(Weekend weekend);

    List<Garde> findByStatut(StatutPlanning statut);

    @Query("SELECT g.kineReserve.id, COUNT(g) FROM Garde g WHERE g.kineReserve IS NOT NULL GROUP BY g.kineReserve.id")
    List<Object[]> countByKineReserveGrouped();

    @Query("SELECT k.id, COUNT(g) FROM Garde g JOIN g.kinesDeGarde k GROUP BY k.id")
    List<Object[]> countByKinesDeGardeGrouped();
}
