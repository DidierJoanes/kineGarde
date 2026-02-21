package com.gardes.planning_gardes.controller;

import com.gardes.planning_gardes.dto.KineDTO;
import com.gardes.planning_gardes.model.entity.Kine;
import com.gardes.planning_gardes.service.KineService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/kines")
@CrossOrigin(origins = "*") // pour React
public class KineController {

    private final KineService kineService;

    public KineController(KineService kineService) {
        this.kineService = kineService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Kine creerKine(@Valid @RequestBody KineDTO dto) {
        return kineService.creerKine(dto);
    }

    @PostMapping("/auth/login")
    @ResponseStatus(HttpStatus.FOUND)
    public Kine connecterKine(@Valid @RequestBody KineDTO dto) {
        return kineService.connecterKine(dto);
    }

    @GetMapping
    public List<Kine> listerKines() {
        return kineService.listerKines();
    }

    @GetMapping("/{id}")
    public Kine getKine(@PathVariable Long id) {
        return kineService.getKineById(id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        kineService.delete(id);
    }
}
