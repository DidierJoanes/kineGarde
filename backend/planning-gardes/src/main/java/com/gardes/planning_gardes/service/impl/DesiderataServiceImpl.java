package com.gardes.planning_gardes.service.impl;

import com.gardes.planning_gardes.model.entity.Desiderata;
import com.gardes.planning_gardes.model.entity.Kine;
import com.gardes.planning_gardes.repository.DesiderataRepository;
import com.gardes.planning_gardes.repository.KineRepository;
import com.gardes.planning_gardes.service.DesiderataService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DesiderataServiceImpl implements DesiderataService {

    private final DesiderataRepository desiderataRepository;
    private final KineRepository kineRepository;

    public DesiderataServiceImpl(DesiderataRepository desiderataRepository,
                                 KineRepository kineRepository) {
        this.desiderataRepository = desiderataRepository;
        this.kineRepository = kineRepository;
    }

    @Override
    public Desiderata ajouterDesiderata(Desiderata desiderata) {
        return desiderataRepository.save(desiderata);
    }

    @Override
    public List<Desiderata> getDesiderataByKine(Long kineId) {
        Kine kine = kineRepository.findById(kineId)
                .orElseThrow(() -> new RuntimeException("Kiné introuvable"));

        return desiderataRepository.findByKine(kine);
    }

    @Override
    public void delete(Long id) {
        desiderataRepository.deleteById(id);
    }
}
