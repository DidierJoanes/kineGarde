package com.gardes.planning_gardes.repository;

import com.gardes.planning_gardes.model.entity.Desiderata;
import com.gardes.planning_gardes.model.entity.Kine;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface DesiderataRepository extends JpaRepository<Desiderata, Long> {

    List<Desiderata> findByKine(Kine kine);

    List<Desiderata> findByKineId(Long kineId);

    List<Desiderata> findByDateDebutLessThanEqualAndDateFinGreaterThanEqual(
            LocalDate fin,
            LocalDate debut
    );

    List<Desiderata> findByKineIdAndDateDebutLessThanEqualAndDateFinGreaterThanEqual(
            Long kineId,
            LocalDate fin,
            LocalDate debut
    );
}
