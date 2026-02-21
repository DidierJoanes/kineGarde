# 📝 GUIDE D'IMPLÉMENTATION DÉTAILLÉ - ACTIONS PRÉCISES

## 🔴 PHASE 1 : SÉCURITÉ (Critique)

### P1.1 - Sécuriser les credentials ⚠️

**Fichier actuel** : `application.properties`
```properties
spring.datasource.password=666197  ❌
spring.security.user.password=admin  ❌
```

**Action** : Créer `.env.example` et utiliser variables d'environnement

**Fichier à créer** : `backend/planning-gardes/.env.example`
```properties
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=planning_gardes
DB_USER=postgres
DB_PASSWORD=your_secure_password_here

# JWT
JWT_SECRET=your_very_long_secret_key_min_256_bits_base64_encoded_here
JWT_EXPIRATION=3600000

# Server
SERVER_PORT=8080
SERVER_SERVLET_CONTEXT_PATH=/api

# Environment
SPRING_PROFILES_ACTIVE=dev
```

**Fichier à modifier** : `application.properties` → `application.yml`
```yaml
spring:
  application:
    name: planning-gardes
  datasource:
    url: jdbc:postgresql://${DB_HOST:localhost}:${DB_PORT:5432}/${DB_NAME:planning_gardes}
    username: ${DB_USER:postgres}
    password: ${DB_PASSWORD:password}
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: ${SHOW_SQL:false}
    database-platform: org.hibernate.dialect.PostgreSQLDialect
    properties:
      hibernate:
        format_sql: true
  security:
    user:
      name: ${SECURITY_USER:admin}
      password: ${SECURITY_PASSWORD:admin123}

server:
  port: ${SERVER_PORT:8080}

jwt:
  secret: ${JWT_SECRET:default_secret_change_in_production}
  expiration: ${JWT_EXPIRATION:3600000}
```

**Ajouter à `.gitignore`** :
```
.env
.env.local
.env.*.local
application-*.properties
```

---

### P1.2 - Implémenter JWT authentique 🔐

**Dépendances à ajouter dans `pom.xml`** :
```xml
<!-- JWT -->
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-api</artifactId>
    <version>0.12.3</version>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-impl</artifactId>
    <version>0.12.3</version>
    <scope>runtime</scope>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-jackson</artifactId>
    <version>0.12.3</version>
    <scope>runtime</scope>
</dependency>

<!-- Spring Validation -->
<dependency>
    <groupId>jakarta.validation</groupId>
    <artifactId>jakarta.validation-api</artifactId>
    <version>3.0.2</version>
</dependency>
```

**Fichier à créer** : `src/main/java/com/gardes/planning_gardes/security/JwtProvider.java`
```java
package com.gardes.planning_gardes.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Date;

@Slf4j
@Component
public class JwtProvider {

    @Value("${jwt.secret}")
    private String jwtSecret;

    @Value("${jwt.expiration}")
    private long jwtExpiration;

    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(jwtSecret.getBytes());
    }

    public String generateToken(Long userId, String email, String role) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + jwtExpiration);

        return Jwts.builder()
                .setSubject(userId.toString())
                .claim("email", email)
                .claim("role", role)
                .setIssuedAt(now)
                .setExpiration(expiryDate)
                .signWith(getSigningKey(), SignatureAlgorithm.HS512)
                .compact();
    }

    public Long getUserIdFromJWT(String token) {
        try {
            Claims claims = Jwts.parserBuilder()
                    .setSigningKey(getSigningKey())
                    .build()
                    .parseClaimsJws(token)
                    .getBody();
            return Long.parseLong(claims.getSubject());
        } catch (Exception ex) {
            log.error("Failed to get user ID from JWT: {}", ex.getMessage());
            return null;
        }
    }

    public String getEmailFromJWT(String token) {
        try {
            Claims claims = Jwts.parserBuilder()
                    .setSigningKey(getSigningKey())
                    .build()
                    .parseClaimsJws(token)
                    .getBody();
            return claims.get("email", String.class);
        } catch (Exception ex) {
            log.error("Failed to get email from JWT: {}", ex.getMessage());
            return null;
        }
    }

    public String getRoleFromJWT(String token) {
        try {
            Claims claims = Jwts.parserBuilder()
                    .setSigningKey(getSigningKey())
                    .build()
                    .parseClaimsJws(token)
                    .getBody();
            return claims.get("role", String.class);
        } catch (Exception ex) {
            log.error("Failed to get role from JWT: {}", ex.getMessage());
            return null;
        }
    }

    public boolean validateToken(String token) {
        try {
            Jwts.parserBuilder()
                    .setSigningKey(getSigningKey())
                    .build()
                    .parseClaimsJws(token);
            return true;
        } catch (Exception ex) {
            log.error("Invalid JWT token: {}", ex.getMessage());
            return false;
        }
    }
}
```

**Fichier à modifier** : `AuthController.java`
```java
// Remplacer la méthode login :

@PostMapping("/login")
public AuthResponseDTO login(@Valid @RequestBody LoginRequest request) {
    try {
        Kine kine = kineService.connecterParEmailEtMotDePasse(request.getEmail(), request.getPassword());
        
        String token = jwtProvider.generateToken(kine.getId(), kine.getEmail(), kine.getRole().toString());
        String role = kine.getRole().toString();
        long id = kine.getId();
        
        log.info("User logged in: {} (ID: {})", kine.getEmail(), id);
        
        return new AuthResponseDTO(token, role, id);
    } catch (RuntimeException ex) {
        log.warn("Login failed for email: {}", request.getEmail());
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email ou mot de passe incorrect");
    }
}
```

---

### P1.3 - Hasher les mots de passe avec BCrypt 🔐

**Fichier à modifier** : `KineServiceImpl.java`
```java
@Service
public class KineServiceImpl implements KineService {

    private final KineRepository kineRepository;
    private final PasswordEncoder passwordEncoder;  // ✅ Ajouter

    public KineServiceImpl(KineRepository kineRepository, PasswordEncoder passwordEncoder) {
        this.kineRepository = kineRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public Kine creerKine(KineDTO dto) {
        Kine kine = new Kine();
        kine.setNom(dto.getNom());
        kine.setPrenom(dto.getPrenom());
        kine.setEmail(dto.getEmail());
        kine.setNombreWEDesires(dto.getNombreWEDesires());
        kine.setRole(dto.getRole());
        kine.setMotDePasse(passwordEncoder.encode(dto.getMotDePasse())); // ✅ Hash
        return kineRepository.save(kine);
    }

    @Override
    public Kine connecterParEmailEtMotDePasse(String email, String motDePasse) {
        Kine kine = kineRepository.findByEmail(email)  // ✅ Chercher par email
                .orElseThrow(() -> new RuntimeException("Email ou mot de passe incorrect"));
        
        // ✅ Comparer les mots de passe hashés
        if (!passwordEncoder.matches(motDePasse, kine.getMotDePasse())) {
            throw new RuntimeException("Email ou mot de passe incorrect");
        }
        return kine;
    }

    // Les autres méthodes restent inchangées...
}
```

**Modifier le repository** : `KineRepository.java`
```java
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface KineRepository extends JpaRepository<Kine, Long> {
    Optional<Kine> findByEmail(String email);
    // ❌ Supprimer : Optional<Kine> findByEmailAndMotDePasse(String email, String motDePasse);
}
```

---

### P1.4 - Configurer CORS sécurisé 🔒

**Fichier à modifier** : `SecurityConfig.java`
```java
@Configuration
public class SecurityConfig {

    @Value("${cors.allowed-origins:http://localhost:3000}")
    private String allowedOrigins;

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of(allowedOrigins.split(",")));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))  // ✅ CORS configuré
                .csrf(csrf -> csrf.csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse()))  // ✅ CSRF activé
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/auth/**").permitAll()
                        .requestMatchers("/api/health").permitAll()
                        .anyRequest().authenticated()  // ✅ Tout le reste nécessite auth
                )
                .httpBasic();

        return http.build();
    }

    // ... reste inchangé
}
```

**Ajouter au `.yml`** :
```yaml
cors:
  allowed-origins: http://localhost:3000,http://localhost:5173
```

---

### P1.5 - Filtrer les requêtes avec JWT 🔐

**Fichier à créer** : `src/main/java/com/gardes/planning_gardes/security/JwtAuthenticationFilter.java`
```java
package com.gardes.planning_gardes.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.ArrayList;

@Slf4j
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtProvider jwtProvider;

    public JwtAuthenticationFilter(JwtProvider jwtProvider) {
        this.jwtProvider = jwtProvider;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, 
                                    FilterChain filterChain) throws ServletException, IOException {
        try {
            String jwt = getJwtFromRequest(request);

            if (jwt != null && jwtProvider.validateToken(jwt)) {
                Long userId = jwtProvider.getUserIdFromJWT(jwt);
                String role = jwtProvider.getRoleFromJWT(jwt);

                Authentication auth = new UsernamePasswordAuthenticationToken(
                        userId, null, new ArrayList<>());
                SecurityContextHolder.getContext().setAuthentication(auth);
            }
        } catch (Exception ex) {
            log.error("Could not set user authentication: {}", ex.getMessage());
        }

        filterChain.doFilter(request, response);
    }

    private String getJwtFromRequest(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (bearerToken != null && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }
        return null;
    }
}
```

**Enregistrer le filtre dans `SecurityConfig`** :
```java
@Bean
public JwtAuthenticationFilter jwtAuthenticationFilter(JwtProvider jwtProvider) {
    return new JwtAuthenticationFilter(jwtProvider);
}

@Bean
public SecurityFilterChain filterChain(HttpSecurity http, JwtAuthenticationFilter jwtAuthFilter) 
        throws Exception {
    http
            // ... (configuration CORS et CSRF)
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
    return http.build();
}
```

---

## 🟠 PHASE 2 : ARCHITECTURE (Haute Priorité)

### P2.1 - Context API pour l'authentification 👤

**Fichier à créer** : `frontend/src/contexts/AuthContext.jsx`
```jsx
import { createContext, useState, useCallback, useEffect } from 'react';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Restaurer l'utilisateur au chargement
  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    const kineid = localStorage.getItem('kineid');

    if (token && role && kineid) {
      setUser({ id: kineid, role, token });
    }
    setLoading(false);
  }, []);

  const login = useCallback((token, role, id) => {
    localStorage.setItem('token', token);
    localStorage.setItem('role', role);
    localStorage.setItem('kineid', id);
    setUser({ id, role, token });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('kineid');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, error, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
```

**Fichier à créer** : `frontend/src/hooks/useAuth.js`
```javascript
import { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
```

**Modifier `main.jsx`** :
```jsx
import { AuthProvider } from './contexts/AuthContext';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>,
);
```

---

### P2.2 - Créer ErrorBoundary React 🛡️

**Fichier à créer** : `frontend/src/components/ErrorBoundary.jsx`
```jsx
import { Component } from 'react';
import { Alert, Button, Container, Box, Typography } from '@mui/material';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught:', error, errorInfo);
  }

  resetError = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <Container>
          <Box sx={{ mt: 4 }}>
            <Alert severity="error">
              <Typography variant="h6">Une erreur est survenue</Typography>
              <Typography variant="body2" sx={{ mt: 1 }}>
                {this.state.error?.message}
              </Typography>
              <Button 
                variant="contained" 
                onClick={this.resetError}
                sx={{ mt: 2 }}
              >
                Réessayer
              </Button>
            </Alert>
          </Box>
        </Container>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
```

---

### P2.3 - Interfaces pour tous les services 📋

**Créer interfaces manquantes** :

`src/main/java/com/gardes/planning_gardes/service/DesiderataService.java`
```java
public interface DesiderataService {
    Desiderata createDesiderata(DesiderataDTO dto);
    List<Desiderata> getByKine(Long kineId);
    Desiderata updateDesiderata(Long id, DesiderataDTO dto);
    void deleteDesiderata(Long id);
}
```

`src/main/java/com/gardes/planning_gardes/service/EchangeService.java`
```java
public interface EchangeService {
    Echange createEchange(EchangeDTO dto);
    List<Echange> getByStatus(StatutEchange status);
    Echange acceptEchange(Long id);
    Echange refuseEchange(Long id);
}
```

---

### P2.4 - Implémenter pagination 📑

**Modifier `KineService`** :
```java
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface KineService {
    // ...
    Page<Kine> listerKinesAvecPagination(Pageable pageable);
}
```

**Modifier `KineServiceImpl`** :
```java
@Override
public Page<Kine> listerKinesAvecPagination(Pageable pageable) {
    return kineRepository.findAll(pageable);
}
```

**Modifier `KineController`** :
```java
@GetMapping
public ResponseEntity<Page<Kine>> listerKines(
    @RequestParam(defaultValue = "0") int page,
    @RequestParam(defaultValue = "10") int size
) {
    Pageable pageable = PageRequest.of(page, size, Sort.by("nom").ascending());
    return ResponseEntity.ok(kineService.listerKinesAvecPagination(pageable));
}
```

---

### P2.5 - Validation robuste 🔍

**Fichier à créer** : `src/main/java/com/gardes/planning_gardes/exception/ResourceNotFoundException.java`
```java
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
}
```

**Modifier `GlobalExceptionHandler`** :
```java
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ResponseStatus(HttpStatus.BAD_REQUEST)
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ApiError handleValidationErrors(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getFieldErrors().forEach(error ->
                errors.put(error.getField(), error.getDefaultMessage())
        );
        return new ApiError(HttpStatus.BAD_REQUEST.value(), "Validation failed", errors);
    }

    @ResponseStatus(HttpStatus.NOT_FOUND)
    @ExceptionHandler(ResourceNotFoundException.class)
    public ApiError handleNotFound(ResourceNotFoundException ex) {
        return new ApiError(HttpStatus.NOT_FOUND.value(), ex.getMessage(), null);
    }

    @ResponseStatus(HttpStatus.INTERNAL_SERVER_ERROR)
    @ExceptionHandler(Exception.class)
    public ApiError handleGeneralException(Exception ex) {
        return new ApiError(HttpStatus.INTERNAL_SERVER_ERROR.value(), 
                "An error occurred", ex.getMessage());
    }
}

record ApiError(int status, String message, Object details) {}
```

---

### P2.6 - Configuration centralisée (.env) ⚙️

**Frontend - Fichier à créer** : `frontend/.env.example`
```
VITE_API_URL=http://localhost:8080/api
VITE_APP_NAME=Planning Gardes
VITE_LOG_LEVEL=info
```

**Frontend - Modifier `vite.config.js`** :
```javascript
export default defineConfig({
  plugins: [react()],
  define: {
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version),
  },
  server: {
    proxy: {
      '/api': {
        target: process.env.VITE_API_URL || 'http://localhost:8080',
        changeOrigin: true,
      }
    }
  }
})
```

**Frontend - Modifier `api/axiosConfig.js`** :
```javascript
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      localStorage.removeItem("kineid");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;
```

---

*Voir le document suivant pour les phases P3 et P4*
