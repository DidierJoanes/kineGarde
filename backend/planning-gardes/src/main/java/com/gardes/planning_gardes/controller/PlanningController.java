package com.gardes.planning_gardes.controller;

import com.gardes.planning_gardes.model.entity.Garde;
import com.gardes.planning_gardes.service.PlanningService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/planning")
@CrossOrigin(origins = "*")
public class PlanningController {

    private final PlanningService planningService;

    public PlanningController(PlanningService planningService) {
        this.planningService = planningService;
    }

    @PostMapping("/generer/{annee}")
    public List<Garde> genererPlanning(@PathVariable int annee) {
        return planningService.genererPlanning(annee);
    }

    @DeleteMapping("/{annee}")
    public ResponseEntity<?> supprimerPlanning(@PathVariable int annee) {
        planningService.supprimerPlanning(annee);
        return ResponseEntity.ok("Planning supprimé avec succès");
    }

    @GetMapping("/{annee}/exists")
    public ResponseEntity<Boolean> existsPlanningForYear(@PathVariable int annee) {
        return ResponseEntity.ok(planningService.existsPlanningForYear(annee));
    }

    @PutMapping("/valider")
    public ResponseEntity<?> valider() {
        planningService.validerPlanning();
        return ResponseEntity.ok("Planning validé avec succès");
    }

    @GetMapping
    public List<Garde> consulterPlanning() {
        return planningService.consulterPlanning();
    }
}
