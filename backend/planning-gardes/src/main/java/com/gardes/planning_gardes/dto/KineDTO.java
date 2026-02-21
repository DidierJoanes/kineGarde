package com.gardes.planning_gardes.dto;

import com.gardes.planning_gardes.model.enums.UserRole;
import jakarta.validation.constraints.*;

public class KineDTO {

    @NotBlank
    private String nom;

    @NotBlank
    private String prenom;

    @Email
    @NotBlank
    private String email;

    @Min(1)
    @Max(20)
    private int nombreWEDesires;

    @NotNull
    private UserRole role;

    @NotBlank
    private String motDePasse;

    public String getNom() {
        return nom;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public String getPrenom() {
        return prenom;
    }

    public void setPrenom(String prenom) {
        this.prenom = prenom;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public int getNombreWEDesires() {
        return nombreWEDesires;
    }

    public void setNombreWEDesires(int nombreWEDesires) {
        this.nombreWEDesires = nombreWEDesires;
    }

    public UserRole getRole() {
        return role;
    }

    public void setRole(UserRole role) {
        this.role = role;
    }

    public String getMotDePasse() {
        return motDePasse;
    }

    public void setMotDePasse(String motDePasse) {
        this.motDePasse = motDePasse;
    }
}
