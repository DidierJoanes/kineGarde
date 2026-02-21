package com.gardes.planning_gardes.dto;


public class AuthResponseDTO {
    private String token;
    private String role;
    private long id;

    public AuthResponseDTO(String token, String role, long id) {
        this.token = token;
        this.role = role;
        this.id = id;
    }

    public String getToken() {
        return token;
    }

    public String getRole() {
        return role;
    }

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public void setRole(String role) {
        this.role = role;
    }
}
