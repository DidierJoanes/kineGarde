// src/main/java/com/gardes/planning_gardes/model/entity/Kine.java
package com.gardes.planning_gardes.model.entity;

import com.gardes.planning_gardes.model.enums.UserRole;
import jakarta.persistence.*;

@Entity
@Table(name = "kines")
public class Kine {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nom;
    private String prenom;

    @Column(unique = true)
    private String email;

    private String motDePasse;

    private int nombreWEDesires;

    @Enumerated(EnumType.STRING)
    private UserRole role;

    @Column
    private int nombreWEAttribues = 0;

    public Long getId() {
        return id;
    }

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

    public String getMotDePasse() {
        return motDePasse;
    }

    public void setMotDePasse(String motDePasse) {
        this.motDePasse = motDePasse;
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

    public int getNombreWEAttribues() {
        return nombreWEAttribues;
    }

    public void setNombreWEAttribues(int nombreWEAttribues) {
        this.nombreWEAttribues = nombreWEAttribues;
    }
}
