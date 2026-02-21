# 🚀 QUICK START - DÉMARRAGE RAPIDE

**Durée de lecture** : 5 minutes  
**Pour commencer** : 10 minutes

---

## ⚡ 3 ÉTAPES POUR COMMENCER

### Étape 1 : LES FICHIERS À LIRE (ordre exact)
```
1️⃣  Ce fichier (QUICK_START.md)
    └─ ~5 min

2️⃣  INDEX.md
    └─ ~10 min

3️⃣  RESUME_EXECUTIF.md
    └─ ~15 min

TOTAL: 30 minutes pour comprendre l'enjeu
```

### Étape 2 : COMMENCER LA PHASE 1
```
Lire:
    PLAN_IMPLEMENTATION_P1_P2.md (sections P1.1 à P1.5)
    └─ ~45 min

Implémenter (dans l'ordre):
    1. P1.1 Credentials (30 min)
    2. P1.2 JWT (1h)
    3. P1.3 BCrypt (45 min)
    4. P1.4 CORS (20 min)
    5. P1.5 CSRF (10 min)
    
TOTAL: 2-3 jours pour Phase 1 complète
```

### Étape 3 : TESTER & VALIDER
```
Tester:
    ✓ Tests JWT générés
    ✓ Authentification fonctionne
    ✓ Mots de passe hashés
    ✓ CORS restreint
    ✓ CSRF activé

Valider:
    ✓ Commit sur branche
    ✓ Code review
    ✓ Tests passent

TOTAL: 1 jour pour tests & validation
```

---

## 🎯 LES VRAIS PROBLÈMES (à régler en premier)

### 🔴 CRITIQUE #1: Credentials en clair
```
❌ MAUVAIS (actuellement):
   spring.datasource.password=666197
   spring.security.user.password=admin

✅ BON (après):
   spring.datasource.password=${DB_PASSWORD}
   spring.security.user.password=${SECURITY_PASSWORD}

📖 Voir: PLAN_IMPLEMENTATION_P1_P2.md → P1.1
⏱️  Effort: 30 minutes
```

### 🔴 CRITIQUE #2: UUID tokens au lieu de JWT
```
❌ MAUVAIS (actuellement):
   String token = UUID.randomUUID().toString();

✅ BON (après):
   String token = jwtProvider.generateToken(userId, email, role);

📖 Voir: PLAN_IMPLEMENTATION_P1_P2.md → P1.2
⏱️  Effort: 1 heure
```

### 🔴 CRITIQUE #3: Mots de passe en clair
```
❌ MAUVAIS (actuellement):
   kine.setMotDePasse(dto.getMotDePasse());

✅ BON (après):
   kine.setMotDePasse(passwordEncoder.encode(dto.getMotDePasse()));

📖 Voir: PLAN_IMPLEMENTATION_P1_P2.md → P1.3
⏱️  Effort: 45 minutes
```

---

## 📋 CHECKLIST IMMÉDIATE (5 items)

```
Cette semaine:
☐ Lire INDEX + RESUME_EXECUTIF
☐ Créer branche feature/optimization
☐ Implémenter P1.1 (Credentials)
☐ Implémenter P1.2 (JWT)
☐ Tester et valider
```

---

## 🔧 COMMANDES RAPIDES

### Créer une branche
```bash
git checkout -b feature/optimization
```

### Builder le projet
```bash
cd backend/planning-gardes
mvn clean package
```

### Lancer en dev
```bash
mvn spring-boot:run
```

### Lancer frontend
```bash
cd frontend/planning-gardes-ui
npm install
npm run dev
```

---

## 📊 GAINS IMMÉDIATS (après P1)

```
Sécurité    : 2/10  →  7/10  (+250%)
Confiance   : ❌    →  ✅
Risques     : CRITIQUE → Acceptable
```

---

## 🚨 ACTIONS URGENTES AUJOURD'HUI

```
1. Créer variable d'environnement DB_PASSWORD
2. Créer fichier .env.example
3. Ajouter dépendance JJWT au pom.xml
4. Créer fichier JwtProvider.java
5. Modifier AuthController.java
```

**Durée totale** : ~2-3 heures

---

## 📞 BESOIN D'AIDE?

| Question | Réponse |
|----------|---------|
| Par où commencer? | Lisez INDEX + RESUME_EXECUTIF |
| C'est combien de temps? | 10-14 jours pour tout |
| C'est urgent? | OUI! Phase 1 d'abord |
| J'ai pas le temps? | Faites au moins P1 |
| Comment déployer? | Voir PLAN_P3_P4 → P4.1 |

---

## ✨ C'EST TOUT!

Vous avez maintenant les clés pour optimiser Planning-Gardes.

**Prochaine action** : Ouvrir `INDEX.md`

→ Bon courage! 🚀

---

**Créé le 18/02/2026**  
**Status: Prêt à commencer** ✅
