# 📝 GUIDE D'IMPLÉMENTATION DÉTAILLÉ - PHASES P3 & P4

## 🟡 PHASE 3 : PERFORMANCE & UX

### P3.1 - Caching avec Spring Cache ⚡

**Ajouter dépendance dans `pom.xml`** :
```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-cache</artifactId>
</dependency>
```

**Fichier à créer** : `src/main/java/com/gardes/planning_gardes/config/CacheConfig.java`
```java
package com.gardes.planning_gardes.config;

import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Bean;
import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.cache.CacheManager;
import org.springframework.cache.caffeine.CaffeineCacheManager;
import java.util.concurrent.TimeUnit;

@Configuration
@EnableCaching
public class CacheConfig {

    @Bean
    public CacheManager cacheManager() {
        CaffeineCacheManager cacheManager = new CaffeineCacheManager(
            "kines", "gardes", "desideratas", "weekends"
        );
        cacheManager.setCaffeine(Caffeine.newBuilder()
                .expireAfterWrite(10, TimeUnit.MINUTES)
                .maximumSize(1000));
        return cacheManager;
    }
}
```

**Modifier `KineServiceImpl`** :
```java
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.CacheEvict;

@Service
public class KineServiceImpl implements KineService {

    @Override
    @Cacheable(value = "kines", key = "#id")
    public Kine getKineById(Long id) {
        return kineRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Kiné " + id + " introuvable"));
    }

    @Override
    @Cacheable(value = "kines")
    public List<Kine> listerKines() {
        return kineRepository.findAll();
    }

    @Override
    @CacheEvict(value = "kines", allEntries = true)
    public Kine creerKine(KineDTO dto) {
        // ... logique de création
    }

    @Override
    @CacheEvict(value = "kines", key = "#id")
    public void delete(Long id) {
        kineRepository.deleteById(id);
    }
}
```

**Ajouter au `application.yml`** :
```yaml
spring:
  cache:
    type: caffeine
    caffeine:
      spec: maximumSize=1000,expireAfterWrite=10m
```

---

### P3.2 - React Query pour le caching côté client 🎯

**Ajouter dépendance dans `package.json`** :
```bash
npm install @tanstack/react-query axios
```

**Fichier à créer** : `frontend/src/hooks/useFetch.js`
```javascript
import { useQuery } from '@tanstack/react-query';
import api from '../api/axiosConfig';

export function useFetch(key, url, options = {}) {
  return useQuery({
    queryKey: [key],
    queryFn: async () => {
      const { data } = await api.get(url);
      return data;
    },
    staleTime: 1000 * 60 * 5, // 5 min
    gcTime: 1000 * 60 * 10, // 10 min (anciennement cacheTime)
    retry: 2,
    ...options,
  });
}
```

**Fichier à créer** : `frontend/src/hooks/useMutation.js`
```javascript
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axiosConfig';

export function useApiMutation(method = 'post', invalidateKeys = []) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ url, data }) => {
      if (method === 'post') return (await api.post(url, data)).data;
      if (method === 'put') return (await api.put(url, data)).data;
      if (method === 'delete') return (await api.delete(url)).data;
    },
    onSuccess: () => {
      invalidateKeys.forEach(key => queryClient.invalidateQueries({ queryKey: [key] }));
    },
    onError: (error) => {
      console.error('Mutation error:', error);
    },
  });
}
```

**Modifier `main.jsx`** :
```jsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './contexts/AuthContext';

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </QueryClientProvider>
  </React.StrictMode>,
);
```

**Exemple d'utilisation dans un composant** :
```jsx
import { useFetch } from '../hooks/useFetch';

function KinesList() {
  const { data: kines, isLoading, error } = useFetch('kines', '/api/kines?page=0&size=10');

  if (isLoading) return <Loader />;
  if (error) return <Alert severity="error">{error.message}</Alert>;

  return (
    <Table>
      {kines.content.map(k => (
        <TableRow key={k.id}>
          <TableCell>{k.nom} {k.prenom}</TableCell>
        </TableRow>
      ))}
    </Table>
  );
}
```

---

### P3.3 - Optimiser les requêtes SQL 🗄️

**Créer migration `V3__add_indexes.sql`** :
```sql
-- Indexes pour les recherches fréquentes
CREATE INDEX idx_kines_email ON kines(email);
CREATE INDEX idx_kines_role ON kines(role);
CREATE INDEX idx_gardes_date ON gardes(date_garde);
CREATE INDEX idx_desideratas_kine ON desideratas(kine_id);
CREATE INDEX idx_echanges_statut ON echanges(statut);
CREATE INDEX idx_echanges_kine_demandeur ON echanges(kine_demandeur_id);

-- Index composite pour les recherches combinées
CREATE INDEX idx_weekends_kine_date ON weekends(kine_id, date_weekend);
```

**Créer entities avec FetchType.LAZY** :
```java
@Entity
@Table(name = "kines")
public class Kine {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @OneToMany(mappedBy = "kine", fetch = FetchType.LAZY)
    private List<Desiderata> desideratas;
    
    @OneToMany(mappedBy = "kine", fetch = FetchType.LAZY)
    private List<Garde> gardes;
}
```

**Créer DTO pour les listes** :
```java
public class KineListDTO {
    private Long id;
    private String nom;
    private String prenom;
    private String email;
    // Pas de relations complexes
}
```

**Modifier requêtes JPA** :
```java
public interface DesiderataRepository extends JpaRepository<Desiderata, Long> {
    // ✅ Projection pour les listes
    @Query("SELECT new com.gardes.planning_gardes.dto.DesiderataListDTO(d.id, d.kine.nom, d.date) FROM Desiderata d WHERE d.kine.id = ?1")
    List<DesiderataListDTO> findByKineId(Long kineId);
}
```

---

### P3.4 - Logging structuré avec SLF4J 📊

**Modifier `pom.xml` (déjà inclus dans Spring Boot, mais améliorer)** :
```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-logging</artifactId>
</dependency>

<!-- Option : Stack Trace Plus readables -->
<dependency>
    <groupId>io.github.mikesafonov</groupId>
    <artifactId>pretty-logger</artifactId>
    <version>1.1.0</version>
</dependency>
```

**Créer fichier `logback-spring.xml`** :
```xml
<?xml version="1.0" encoding="UTF-8"?>
<configuration>
  <springProperty name="LOG_LEVEL" source="logging.level.root" defaultValue="INFO"/>
  
  <appender name="CONSOLE" class="ch.qos.logback.core.ConsoleAppender">
    <encoder>
      <pattern>%d{HH:mm:ss.SSS} [%thread] %-5level %logger{36} - %msg%n</pattern>
    </encoder>
  </appender>

  <appender name="FILE" class="ch.qos.logback.core.rolling.RollingFileAppender">
    <file>logs/application.log</file>
    <encoder>
      <pattern>%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{36} - %msg%n</pattern>
    </encoder>
    <rollingPolicy class="ch.qos.logback.core.rolling.SizeAndTimeBasedRollingPolicy">
      <fileNamePattern>logs/application-%d{yyyy-MM-dd}.%i.log</fileNamePattern>
      <maxFileSize>10MB</maxFileSize>
      <maxHistory>10</maxHistory>
    </rollingPolicy>
  </appender>

  <root level="${LOG_LEVEL}">
    <appender-ref ref="CONSOLE"/>
    <appender-ref ref="FILE"/>
  </root>

  <logger name="com.gardes.planning_gardes" level="DEBUG"/>
  <logger name="org.springframework" level="INFO"/>
</configuration>
```

**Créer AOP pour les logs** :
```java
package com.gardes.planning_gardes.aop;

import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.stereotype.Component;
import java.util.Arrays;

@Aspect
@Component
@Slf4j
public class LoggingAspect {

    @Around("execution(* com.gardes.planning_gardes.controller.*.*(..))")
    public Object logControllerExecution(ProceedingJoinPoint joinPoint) throws Throwable {
        String methodName = joinPoint.getSignature().getName();
        Object[] args = joinPoint.getArgs();
        
        log.info("→ [{}] Called with args: {}", methodName, Arrays.toString(args));
        
        long startTime = System.currentTimeMillis();
        try {
            Object result = joinPoint.proceed();
            long duration = System.currentTimeMillis() - startTime;
            log.info("← [{}] Completed in {}ms", methodName, duration);
            return result;
        } catch (Exception ex) {
            log.error("✗ [{}] Failed: {}", methodName, ex.getMessage());
            throw ex;
        }
    }
}
```

**Ajouter au `application.yml`** :
```yaml
logging:
  level:
    root: INFO
    com.gardes.planning_gardes: DEBUG
  file:
    name: logs/application.log
```

---

### P3.5 - Validation de formulaires React 📝

**Ajouter dépendances** :
```bash
npm install react-hook-form zod @hookform/resolvers
```

**Exemple de formulaire validé** :
```jsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { TextField, Button, Alert } from '@mui/material';

const kineSchema = z.object({
  email: z.string().email('Email invalide'),
  nom: z.string().min(2, 'Minimum 2 caractères'),
  prenom: z.string().min(2, 'Minimum 2 caractères'),
  password: z.string().min(8, 'Minimum 8 caractères'),
});

function CreateKineForm() {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(kineSchema),
  });

  const onSubmit = async (data) => {
    // Envoyer à l'API
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <TextField
        {...register('email')}
        error={!!errors.email}
        helperText={errors.email?.message}
      />
      <TextField
        {...register('nom')}
        error={!!errors.nom}
        helperText={errors.nom?.message}
      />
      {/* ... autres champs */}
      <Button type="submit">Créer</Button>
    </form>
  );
}
```

---

### P3.6 - Supprimer TestRestController ⚠️

**Action** : Supprimer le fichier
```bash
rm backend/planning-gardes/src/main/java/com/gardes/planning_gardes/TestRestController.java
```

---

## 🟢 PHASE 4 : INFRA & DEVOPS

### P4.1 - Docker & Docker Compose 🐳

**Fichier à créer** : `backend/planning-gardes/Dockerfile`
```dockerfile
# Stage 1: Build
FROM maven:3.9.0-eclipse-temurin-17 AS builder
WORKDIR /app
COPY . .
RUN mvn clean package -DskipTests

# Stage 2: Runtime
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=builder /app/target/planning-gardes-*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

**Fichier à créer** : `frontend/planning-gardes-ui/Dockerfile`
```dockerfile
# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Runtime
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**Fichier à créer** : `frontend/planning-gardes-ui/nginx.conf`
```nginx
server {
    listen 80;
    location / {
        root /usr/share/nginx/html;
        index index.html index.htm;
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://backend:8080/api;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

**Fichier à créer** : `docker-compose.yml` (racine du projet)
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: ${DB_NAME:-planning_gardes}
      POSTGRES_USER: ${DB_USER:-postgres}
      POSTGRES_PASSWORD: ${DB_PASSWORD:-postgres}
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${DB_USER:-postgres}"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build:
      context: ./backend/planning-gardes
      dockerfile: Dockerfile
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/${DB_NAME:-planning_gardes}
      SPRING_DATASOURCE_USERNAME: ${DB_USER:-postgres}
      SPRING_DATASOURCE_PASSWORD: ${DB_PASSWORD:-postgres}
      JWT_SECRET: ${JWT_SECRET:-your_secret_key}
      SPRING_PROFILES_ACTIVE: prod
    ports:
      - "8080:8080"
    depends_on:
      postgres:
        condition: service_healthy
    volumes:
      - ./logs:/app/logs

  frontend:
    build:
      context: ./frontend/planning-gardes-ui
      dockerfile: Dockerfile
    environment:
      VITE_API_URL: http://backend:8080/api
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  postgres_data:

networks:
  default:
    name: kinegarde_network
```

**Fichier à créer** : `.env.production`
```
DB_NAME=planning_gardes
DB_USER=postgres
DB_PASSWORD=your_production_password
JWT_SECRET=your_production_jwt_secret_min_256_bits
```

**Commandes d'utilisation** :
```bash
# Lancer en développement
docker-compose up -d

# Lancer en production
docker-compose --env-file .env.production up -d

# Arrêter
docker-compose down
```

---

### P4.2 - Configurer build multi-env 🔧

**Créer `application.yml`** (remplacer `.properties`)
```yaml
spring:
  config:
    activate:
      on-profile: dev
---
spring:
  config:
    activate:
      on-profile: prod
```

**Créer `application-dev.yml`** :
```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/planning_gardes
    username: postgres
    password: postgres
  jpa:
    show-sql: true
    hibernate:
      ddl-auto: update
  security:
    user:
      password: admin123

jwt:
  expiration: 86400000

server:
  port: 8080

logging:
  level:
    root: INFO
    com.gardes.planning_gardes: DEBUG
```

**Créer `application-prod.yml`** :
```yaml
spring:
  datasource:
    url: ${SPRING_DATASOURCE_URL}
    username: ${SPRING_DATASOURCE_USERNAME}
    password: ${SPRING_DATASOURCE_PASSWORD}
  jpa:
    show-sql: false
    hibernate:
      ddl-auto: validate
    properties:
      hibernate:
        jdbc:
          batch_size: 20
        order_inserts: true
        order_updates: true

jwt:
  expiration: 3600000

server:
  port: 8080
  compression:
    enabled: true
    min-response-size: 1024

logging:
  level:
    root: WARN
    com.gardes.planning_gardes: INFO
```

**Frontend - Créer `.env.development`** :
```
VITE_API_URL=http://localhost:8080/api
VITE_LOG_LEVEL=debug
```

**Frontend - Créer `.env.production`** :
```
VITE_API_URL=https://api.kinegarde.prod/api
VITE_LOG_LEVEL=error
```

---

### P4.3 - GitHub Actions (CI/CD) 🚀

**Fichier à créer** : `.github/workflows/backend-test.yml`
```yaml
name: Backend Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_DB: planning_gardes
          POSTGRES_USER: postgres
          POSTGRES_PASSWORD: postgres
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432

    steps:
      - uses: actions/checkout@v4
      - name: Set up Java
        uses: actions/setup-java@v4
        with:
          java-version: '17'
          distribution: 'temurin'
          cache: maven
      
      - name: Run tests
        run: cd backend/planning-gardes && mvn clean test
      
      - name: Build
        run: cd backend/planning-gardes && mvn clean package -DskipTests
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
```

**Fichier à créer** : `.github/workflows/frontend-test.yml`
```yaml
name: Frontend Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
      - name: Set up Node
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
          cache-dependency-path: frontend/planning-gardes-ui/package-lock.json
      
      - name: Install dependencies
        run: cd frontend/planning-gardes-ui && npm ci
      
      - name: Lint
        run: cd frontend/planning-gardes-ui && npm run lint
      
      - name: Build
        run: cd frontend/planning-gardes-ui && npm run build
```

---

### P4.4 - Tests unitaires 🧪

**Backend - Ajouter `pom.xml`** :
```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-test</artifactId>
    <scope>test</scope>
</dependency>
<dependency>
    <groupId>io.rest-assured</groupId>
    <artifactId>rest-assured</artifactId>
    <scope>test</scope>
</dependency>
```

**Créer test backend** : `src/test/java/.../service/KineServiceTest.java`
```java
@SpringBootTest
class KineServiceTest {

    @MockBean
    private KineRepository kineRepository;

    @InjectMocks
    private KineServiceImpl kineService;

    @Test
    void testCreateKine() {
        KineDTO dto = new KineDTO("test@example.com", "Dupont", "Jean", 5);
        Kine kine = new Kine();
        
        when(kineRepository.save(any())).thenReturn(kine);
        
        Kine result = kineService.creerKine(dto);
        
        assertNotNull(result);
        verify(kineRepository, times(1)).save(any());
    }
}
```

**Frontend - Modifier `package.json`** :
```json
{
  "scripts": {
    "test": "vitest",
    "test:ui": "vitest --ui"
  },
  "devDependencies": {
    "vitest": "^1.0.0",
    "@testing-library/react": "^14.0.0",
    "@testing-library/jest-dom": "^6.0.0"
  }
}
```

**Frontend - Créer test** : `src/__tests__/auth.test.jsx`
```javascript
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import Login from '../auth/Login';

describe('Login Component', () => {
  it('renders login form', () => {
    render(<Login />);
    expect(screen.getByText(/Connexion/i)).toBeDefined();
  });
});
```

---

### P4.5 - Actuator pour les métriques 📊

**Ajouter `pom.xml`** :
```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>
<dependency>
    <groupId>io.micrometer</groupId>
    <artifactId>micrometer-registry-prometheus</artifactId>
</dependency>
```

**Ajouter à `application.yml`** :
```yaml
management:
  endpoints:
    web:
      exposure:
        include: health,metrics,info
  endpoint:
    health:
      show-details: always
  metrics:
    export:
      prometheus:
        enabled: true
```

**Endpoints disponibles** :
- `http://localhost:8080/actuator/health` - Santé de l'appli
- `http://localhost:8080/actuator/metrics` - Métriques
- `http://localhost:8080/actuator/prometheus` - Format Prometheus

---

### P4.6 - Swagger/OpenAPI 📚

**Ajouter `pom.xml`** :
```xml
<dependency>
    <groupId>org.springdoc</groupId>
    <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
    <version>2.3.0</version>
</dependency>
```

**Créer configuration** :
```java
@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Planning Gardes API")
                        .version("1.0.0")
                        .description("API de gestion des gardes des kinésithérapeutes"));
    }
}
```

**Ajouter annotations sur les contrôleurs** :
```java
@RestController
@RequestMapping("/api/kines")
@Tag(name = "Kines", description = "Gestion des kinésithérapeutes")
public class KineController {

    @GetMapping("/{id}")
    @Operation(summary = "Récupérer un kiné par ID")
    @ApiResponse(responseCode = "200", description = "Kiné trouvé")
    public ResponseEntity<Kine> getKine(@PathVariable Long id) {
        // ...
    }
}
```

**Accéder à Swagger UI** : `http://localhost:8080/swagger-ui.html`

---

## 📋 CHECKLIST DE DÉPLOIEMENT

- [ ] Tests unitaires passent (backend + frontend)
- [ ] Pas de secrets en dur dans le code
- [ ] CORS configuré pour domaines spécifiques
- [ ] JWT implémenté et validé
- [ ] Passwords hashés avec BCrypt
- [ ] Logging structuré en place
- [ ] Docker images buildées avec succès
- [ ] docker-compose testé localement
- [ ] GitHub Actions CI/CD opérationnel
- [ ] Actuator metrics accessible
- [ ] Swagger/OpenAPI documenté
- [ ] Base de données migrée avec Flyway
- [ ] Variables d'environnement en `.env.example`
- [ ] README.md avec instructions de déploiement

---

## 🎯 TIMELINE ESTIMÉE

| Phase | Durée | Effort |
|-------|-------|--------|
| **P1 - Sécurité** | 2-3 jours | 🔴 Critique |
| **P2 - Architecture** | 3-4 jours | 🟠 Haute |
| **P3 - Performance** | 2-3 jours | 🟡 Moyen |
| **P4 - DevOps** | 3-4 jours | 🟢 Faible |
| **Total** | **10-14 jours** | **~200h-240h** |

---

## 📞 SUPPORT & DOCUMENTATION

- **GitHub Wiki** : Documentation du projet
- **Issues** : Suivi des bugs et features
- **Swagger UI** : Documentation API interactive
- **Actuator** : Health checks et métriques
- **Logs** : `logs/application.log`

---

*Documentation complète générée le 18/02/2026*
