package com.gardes.planning_gardes.controller;

import com.gardes.planning_gardes.dto.AuthResponseDTO;
import com.gardes.planning_gardes.dto.LoginRequest;
import com.gardes.planning_gardes.model.entity.Kine;
import com.gardes.planning_gardes.service.KineService;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final KineService kineService;

    public AuthController(KineService kineService) {
        this.kineService = kineService;
    }

    @PostMapping("/login")
    public AuthResponseDTO login(@Valid @RequestBody LoginRequest request) {
        try {
            Kine kine = kineService.connecterParEmailEtMotDePasse(request.getEmail(), request.getPassword());
            String token = UUID.randomUUID().toString();
            String role = kine.getRole().toString();
            long id = kine.getId();
            log.info(String.valueOf(id));

            return new AuthResponseDTO(token, role, id);
        } catch (RuntimeException ex) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email or password incorrect");
        }
    }
}
