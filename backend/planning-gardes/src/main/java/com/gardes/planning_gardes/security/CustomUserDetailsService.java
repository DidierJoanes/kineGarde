package com.gardes.planning_gardes.security;

import com.gardes.planning_gardes.model.entity.Kine;
import com.gardes.planning_gardes.repository.KineRepository;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final KineRepository kineRepository;

    public CustomUserDetailsService(KineRepository kineRepository) {
        this.kineRepository = kineRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {

        Kine kine = kineRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("Utilisateur introuvable"));

        return User.builder()
                .username(kine.getEmail())
                .password(kine.getMotDePasse())
                .roles(kine.getRole().name())
                .build();
    }
}
