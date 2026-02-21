package com.gardes.planning_gardes.service.impl;

import com.gardes.planning_gardes.model.entity.Desiderata;
import com.gardes.planning_gardes.model.entity.Garde;
import com.gardes.planning_gardes.model.entity.Kine;
import com.gardes.planning_gardes.model.entity.Weekend;
import com.gardes.planning_gardes.model.enums.StatutPlanning;
import com.gardes.planning_gardes.repository.DesiderataRepository;
import com.gardes.planning_gardes.repository.GardeRepository;
import com.gardes.planning_gardes.repository.KineRepository;
import com.gardes.planning_gardes.repository.WeekendRepository;
import com.gardes.planning_gardes.service.PlanningService;
import com.gardes.planning_gardes.service.EchangeService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.Month;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class PlanningServiceImpl implements PlanningService {

    private final GardeRepository gardeRepository;
    private final WeekendRepository weekendRepository;
    private final KineRepository kineRepository;
    private final DesiderataRepository desiderataRepository;
    private final EchangeService echangeService;

    public PlanningServiceImpl(GardeRepository gardeRepository,
                               WeekendRepository weekendRepository,
                               KineRepository kineRepository,
                               DesiderataRepository desiderataRepository,
                               EchangeService echangeService) {
        this.gardeRepository = gardeRepository;
        this.weekendRepository = weekendRepository;
        this.kineRepository = kineRepository;
        this.desiderataRepository = desiderataRepository;
        this.echangeService = echangeService;
    }

    private List<Weekend> genererWeekends(int annee) {
        List<Weekend> weekends = new ArrayList<>();
        LocalDate date = LocalDate.of(annee, 1, 1);

        while (date.getYear() == annee) {
            if (date.getDayOfWeek() == DayOfWeek.SATURDAY) {
                Weekend w = new Weekend();
                w.setSamedi(date);
                w.setDimanche(date.plusDays(1));
                w.setJourFerie(false); // handled later if needed
                weekends.add(w);
            }
            date = date.plusDays(1);
        }

        return weekendRepository.saveAll(weekends);
    }

    private int nombreKinesPourWeekend(Weekend weekend) {
        Month mois = weekend.getSamedi().getMonth();
        return switch (mois) {
            case MAY, JUNE, JULY, AUGUST, SEPTEMBER, OCTOBER -> 4;
            default -> 5;
        };
    }

    public void deleteGarde(Long id) {

        Garde garde = gardeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Garde introuvable"));

        if (garde.getStatut() == StatutPlanning.VALIDE) {
            throw new RuntimeException("Impossible de modifier un planning validé");
        }

        gardeRepository.delete(garde);
    }

    @Override
    @Transactional
    public List<Garde> genererPlanning(int annee) {
        List<Garde> planning = new ArrayList<>();

        List<Kine> kines = kineRepository.findAll();
        List<Weekend> weekends = genererWeekends(annee);

        for (Weekend weekend : weekends) {
            int nbKinesRequis = nombreKinesPourWeekend(weekend);

            List<Desiderata> indispos = desiderataRepository
                    .findByDateDebutLessThanEqualAndDateFinGreaterThanEqual(
                            weekend.getDimanche(),
                            weekend.getSamedi()
                    );

            Set<Long> kineIndisposIds = indispos.stream()
                    .map(d -> d.getKine().getId())
                    .collect(Collectors.toSet());

            // Sort by number of assigned weekends (ascending) to balance load
            List<Kine> kinesDisponibles = kines.stream()
                    .filter(k -> !kineIndisposIds.contains(k.getId()))
                    .sorted(Comparator.comparingInt(Kine::getNombreWEAttribues))
                    .collect(Collectors.toList());

            List<Kine> kinesDeGarde = kinesDisponibles.stream()
                    .limit(nbKinesRequis)
                    .collect(Collectors.toList());

            Kine reserve = kinesDisponibles.size() > nbKinesRequis
                    ? kinesDisponibles.get(nbKinesRequis)
                    : null;

            // increment assigned count (nombreWEAttribues)
            kinesDeGarde.forEach(k -> k.setNombreWEAttribues(k.getNombreWEAttribues() + 1));

            Garde garde = new Garde();
            garde.setWeekend(weekend);
            garde.setKinesDeGarde(kinesDeGarde);
            garde.setKineReserve(reserve);
            garde.setStatut(StatutPlanning.PROVISOIRE);

            planning.add(garde);
        }

        // Optionally persist updated kine counters:
        // kineRepository.saveAll(kines);

        return gardeRepository.saveAll(planning);
    }

    @Override
    public boolean existsPlanningForYear(int annee) {
        return gardeRepository.findAll().stream()
                .anyMatch(g -> g.getWeekend() != null && g.getWeekend().getSamedi() != null && g.getWeekend().getSamedi().getYear() == annee);
    }

    @Override
    @Transactional
    public void supprimerPlanning(int annee) {
        // find weekends for year
        java.util.List<com.gardes.planning_gardes.model.entity.Weekend> weekendsToDelete = weekendRepository.findAll().stream()
            .filter(w -> w.getSamedi() != null && w.getSamedi().getYear() == annee)
            .collect(Collectors.toList());

        if (!weekendsToDelete.isEmpty()) {
            // delete gardes associated
            for (com.gardes.planning_gardes.model.entity.Weekend w : weekendsToDelete) {
                java.util.List<Garde> gardes = gardeRepository.findByWeekend(w);
                if (!gardes.isEmpty()) {
                    gardeRepository.deleteAll(gardes);
                }
            }
            weekendRepository.deleteAll(weekendsToDelete);
        }
    }

    @Override
    @Transactional
    public void validerPlanning() {

        List<Garde> gardes = gardeRepository.findAll();

        if (gardes.isEmpty()) {
            throw new RuntimeException("Aucun planning à valider");
        }

        for (Garde garde : gardes) {
            if (garde.getStatut() == StatutPlanning.VALIDE) {
                throw new RuntimeException("Le planning est déjà validé");
            }
            garde.setStatut(StatutPlanning.VALIDE);
        }

        gardeRepository.saveAll(gardes);
        
        // Refuser automatiquement tous les échanges en attente
        echangeService.refuserTousLesEchangesEnAttente();
    }

    @Override
    public List<Garde> consulterPlanning() {
        return gardeRepository.findAll();
    }
}
