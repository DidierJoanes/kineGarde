package com.gardes.planning_gardes.controller;

import com.gardes.planning_gardes.model.entity.Echange;
import com.gardes.planning_gardes.model.enums.StatutEchange;
import com.gardes.planning_gardes.service.EchangeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/echanges")
@CrossOrigin(origins = "*")
public class EchangeController {

    private final EchangeService service;

    public EchangeController(EchangeService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<Echange> create(@RequestBody Echange echange) {
        return ResponseEntity.ok(service.create(echange));
    }

    @GetMapping
    public ResponseEntity<List<Echange>> listAll() {
        return ResponseEntity.ok(service.listAll());
    }

    @GetMapping("/statut/{statut}")
    public ResponseEntity<List<Echange>> listByStatut(@PathVariable StatutEchange statut) {
        return ResponseEntity.ok(service.listByStatut(statut));
    }

    @PatchMapping("/{id}/statut")
    public ResponseEntity<Echange> updateStatut(@PathVariable Long id, @RequestParam StatutEchange statut) {
        return ResponseEntity.ok(service.updateStatut(id, statut));
    }
}
