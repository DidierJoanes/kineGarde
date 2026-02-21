// language: java
package com.gardes.planning_gardes.service.impl;

import com.gardes.planning_gardes.dto.KineDTO;
import com.gardes.planning_gardes.model.entity.Kine;
import com.gardes.planning_gardes.repository.KineRepository;
import com.gardes.planning_gardes.service.KineService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class KineServiceImpl implements KineService {

    private final KineRepository kineRepository;

    public KineServiceImpl(KineRepository kineRepository) {
        this.kineRepository = kineRepository;
    }

    @Override
    public Kine creerKine(KineDTO dto) {
        Kine kine = new Kine();
        kine.setNom(dto.getNom());
        kine.setPrenom(dto.getPrenom());
        kine.setEmail(dto.getEmail());
        kine.setNombreWEDesires(dto.getNombreWEDesires());
        kine.setRole(dto.getRole());
        kine.setMotDePasse(dto.getMotDePasse());

        return kineRepository.save(kine);
    }

    @Override
    public Kine connecterKine(KineDTO dto) {
        return kineRepository.findByEmailAndMotDePasse(dto.getEmail(), dto.getMotDePasse())
                .orElseThrow(() -> new RuntimeException("Email ou mot de passe incorrect"));
    }

    @Override
    public Kine connecterParEmailEtMotDePasse(String email, String motDePasse) {
        return kineRepository.findByEmailAndMotDePasse(email, motDePasse)
                .orElseThrow(() -> new RuntimeException("Email ou mot de passe incorrect"));
    }

    @Override
    public List<Kine> listerKines() {
        return kineRepository.findAll();
    }

    @Override
    public Kine getKineById(Long id) {
        return kineRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Kiné introuvable"));
    }

    @Override
    public void delete(Long id) {
        kineRepository.deleteById(id);
    }
}
