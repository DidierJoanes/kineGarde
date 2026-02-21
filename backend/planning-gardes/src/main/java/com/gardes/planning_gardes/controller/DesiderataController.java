package com.gardes.planning_gardes.controller;

import com.gardes.planning_gardes.model.entity.Desiderata;
import com.gardes.planning_gardes.service.DesiderataService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/desideratas")
@CrossOrigin(origins = "*")
public class DesiderataController {

    private final DesiderataService desiderataService;

    public DesiderataController(DesiderataService desiderataService) {
        this.desiderataService = desiderataService;
    }

    @PostMapping
    public Desiderata ajouterDesiderata(@RequestBody Desiderata desiderata) {
        return desiderataService.ajouterDesiderata(desiderata);
    }

    @GetMapping("/kine/{kineId}")
    public List<Desiderata> getDesiderataParKine(@PathVariable Long kineId) {
        return desiderataService.getDesiderataByKine(kineId);
    }

    @DeleteMapping("/{desiderataId}")
    public void supprimerDesiderata(@PathVariable Long desiderataId) {
        desiderataService.delete(desiderataId);
    }
}
