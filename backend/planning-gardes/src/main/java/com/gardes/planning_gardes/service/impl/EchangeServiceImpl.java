package com.gardes.planning_gardes.service.impl;

import com.gardes.planning_gardes.model.entity.Echange;
import com.gardes.planning_gardes.model.enums.StatutEchange;
import com.gardes.planning_gardes.model.enums.StatutPlanning;
import com.gardes.planning_gardes.repository.EchangeRepository;
import com.gardes.planning_gardes.repository.GardeRepository;
import com.gardes.planning_gardes.service.EchangeService;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EchangeServiceImpl implements EchangeService {

    private final EchangeRepository repository;
    private final GardeRepository gardeRepository;

    public EchangeServiceImpl(EchangeRepository repository, GardeRepository gardeRepository) {
        this.repository = repository;
        this.gardeRepository = gardeRepository;
    }

    @Override
    public Echange create(Echange echange) {
        // Vérifier que le planning n'est pas validé
        java.util.List<com.gardes.planning_gardes.model.entity.Garde> gardes = gardeRepository.findAll();
        
        boolean planningValide = gardes.stream()
                .anyMatch(g -> g.getStatut() == StatutPlanning.VALIDE);
        
        if (planningValide) {
            throw new RuntimeException("Les échanges ne peuvent plus être demandés : le planning est validé");
        }
        
        return repository.save(echange);
    }

    @Override
    public List<Echange> listAll() {
        return repository.findAll();
    }

    @Override
    public List<Echange> listByStatut(StatutEchange statut) {
        return repository.findByStatut(statut);
    }

    @Override
    @Transactional
    public Echange updateStatut(Long id, StatutEchange statut) {
        Echange e = repository.findById(id).orElseThrow(() -> new RuntimeException("Echange introuvable"));

        // If accepted, perform swap of kinés between the two weekends
        if (statut == StatutEchange.ACCEPTEE) {
            if (e.getWeekend() == null || e.getWeekendCible() == null || e.getKineDemandeur() == null || e.getKineCible() == null) {
                throw new RuntimeException("Echange invalide : informations manquantes pour effectuer l'échange");
            }

            // Find garde entries for both weekends
            java.util.List<com.gardes.planning_gardes.model.entity.Garde> gardesSource = gardeRepository.findByWeekend(e.getWeekend());
            java.util.List<com.gardes.planning_gardes.model.entity.Garde> gardesCible = gardeRepository.findByWeekend(e.getWeekendCible());

            if (gardesSource.isEmpty() || gardesCible.isEmpty()) {
                throw new RuntimeException("Garde introuvable pour l'un des weekends concernés");
            }

            com.gardes.planning_gardes.model.entity.Garde gardeSource = gardesSource.get(0);
            com.gardes.planning_gardes.model.entity.Garde gardeCible = gardesCible.get(0);

            // Remove demandeur from source and add cible
            java.util.List<com.gardes.planning_gardes.model.entity.Kine> listSource = new java.util.ArrayList<>(gardeSource.getKinesDeGarde());
            java.util.List<com.gardes.planning_gardes.model.entity.Kine> listCible = new java.util.ArrayList<>(gardeCible.getKinesDeGarde());

            // remove by id equality
            listSource.removeIf(k -> k.getId().equals(e.getKineDemandeur().getId()));
            listCible.removeIf(k -> k.getId().equals(e.getKineCible().getId()));

            // add the swapped kinés
            listSource.add(e.getKineCible());
            listCible.add(e.getKineDemandeur());

            gardeSource.setKinesDeGarde(listSource);
            gardeCible.setKinesDeGarde(listCible);

            // persist updated gardes
            gardeRepository.save(gardeSource);
            gardeRepository.save(gardeCible);
        }

        e.setStatut(statut);
        return repository.save(e);
    }

    @Override
    @Transactional
    public void refuserTousLesEchangesEnAttente() {
        java.util.List<Echange> echangesEnAttente = repository.findByStatut(StatutEchange.EN_ATTENTE);
        for (Echange echange : echangesEnAttente) {
            echange.setStatut(StatutEchange.REFUSEE);
        }
        repository.saveAll(echangesEnAttente);
    }
}
