package com.gardes.planning_gardes.repository;

import com.gardes.planning_gardes.model.entity.Weekend;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.Optional;

public interface WeekendRepository extends JpaRepository<Weekend, Long> {

    Optional<Weekend> findBySamedi(LocalDate samedi);
}
