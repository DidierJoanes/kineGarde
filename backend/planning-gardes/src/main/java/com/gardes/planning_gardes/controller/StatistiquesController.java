package com.gardes.planning_gardes.controller;

import com.gardes.planning_gardes.dto.StatistiquesResponse;
import com.gardes.planning_gardes.model.entity.Garde;
import com.gardes.planning_gardes.model.entity.Kine;
import com.gardes.planning_gardes.model.entity.Weekend;
import com.gardes.planning_gardes.model.enums.StatutEchange;
import com.gardes.planning_gardes.repository.GardeRepository;
import com.gardes.planning_gardes.repository.KineRepository;
import com.gardes.planning_gardes.repository.EchangeRepository;
import com.gardes.planning_gardes.repository.WeekendRepository;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Month;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/statistiques")
@CrossOrigin(origins = "*")
public class StatistiquesController {

    private final GardeRepository gardeRepository;
    private final KineRepository kineRepository;
    private final EchangeRepository echangeRepository;
    private final WeekendRepository weekendRepository;

    public StatistiquesController(GardeRepository gardeRepository,
                                  KineRepository kineRepository,
                                  EchangeRepository echangeRepository,
                                  WeekendRepository weekendRepository) {
        this.gardeRepository = gardeRepository;
        this.kineRepository = kineRepository;
        this.echangeRepository = echangeRepository;
        this.weekendRepository = weekendRepository;
    }

    @GetMapping
    public StatistiquesResponse getStatistiques() {
        StatistiquesResponse res = new StatistiquesResponse();

        // totalGardes
        long totalGardes = gardeRepository.count();
        res.setTotalGardes(totalGardes);

        // gardesParKine -> itérer toutes les gardes et compter : si kineReserve present on compte lui, sinon on compte les candidats
        Map<Long, Long> countsByKineId = new HashMap<>();
        Map<Long, String> kineNames = new HashMap<>();

        List<Garde> allGardes = gardeRepository.findAll();
        for (Garde g : allGardes) {
            Kine reserve = g.getKineReserve();
            if (reserve != null) {
                countsByKineId.merge(reserve.getId(), 1L, Long::sum);
                String nom = (reserve.getPrenom() != null && !reserve.getPrenom().isEmpty()) ? reserve.getPrenom() : reserve.getNom();
                kineNames.put(reserve.getId(), nom != null ? nom : "");
            } else {
                List<Kine> candidats = g.getKinesDeGarde();
                if (candidats != null) {
                    for (Kine k : candidats) {
                        if (k == null) continue;
                        countsByKineId.merge(k.getId(), 1L, Long::sum);
                        String nom = (k.getPrenom() != null && !k.getPrenom().isEmpty()) ? k.getPrenom() : k.getNom();
                        kineNames.put(k.getId(), nom != null ? nom : "");
                    }
                }
            }
        }

        List<StatistiquesResponse.GardesParKine> gardesParKine = countsByKineId.entrySet().stream()
                .map(e -> new StatistiquesResponse.GardesParKine(kineNames.get(e.getKey()), e.getValue()))
                .sorted(Comparator.comparingLong(StatistiquesResponse.GardesParKine::getTotal).reversed())
                .collect(Collectors.toList());

        res.setGardesParKine(gardesParKine);

        // repartitionMensuelle -> par mois à partir du weekend.samedi
        Map<Month, Long> byMonth = new LinkedHashMap<>();
        for (Garde g : allGardes) {
            Weekend w = g.getWeekend();
            if (w != null && w.getSamedi() != null) {
                Month m = w.getSamedi().getMonth();
                byMonth.put(m, byMonth.getOrDefault(m, 0L) + 1);
            }
        }

        List<StatistiquesResponse.RepartitionMensuelle> repartition = byMonth.entrySet().stream()
                .map(e -> new StatistiquesResponse.RepartitionMensuelle(frMonthName(e.getKey()), e.getValue()))
                .collect(Collectors.toList());

        res.setRepartitionMensuelle(repartition);

        // echanges stats
        long totalEchanges = echangeRepository.count();
        long acceptes = echangeRepository.findByStatut(StatutEchange.ACCEPTEE).size();
        long refuses = echangeRepository.findByStatut(StatutEchange.REFUSEE).size();

        StatistiquesResponse.EchangesStats echangesStats = new StatistiquesResponse.EchangesStats(totalEchanges, acceptes, refuses);
        res.setEchanges(echangesStats);

        return res;
    }

    private String frMonthName(Month month) {
        return switch (month) {
            case JANUARY -> "Janvier";
            case FEBRUARY -> "Février";
            case MARCH -> "Mars";
            case APRIL -> "Avril";
            case MAY -> "Mai";
            case JUNE -> "Juin";
            case JULY -> "Juillet";
            case AUGUST -> "Août";
            case SEPTEMBER -> "Septembre";
            case OCTOBER -> "Octobre";
            case NOVEMBER -> "Novembre";
            case DECEMBER -> "Décembre";
        };
    }
}
