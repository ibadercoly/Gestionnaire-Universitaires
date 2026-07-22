# Gestion Universitaire

Application de gestion universitaire à destination de trois profils : **étudiant**, **enseignant** et **administrateur**. Chaque rôle dispose d'un accès restreint aux fonctionnalités qui le concernent, avec un contrôle d'accès appliqué à la fois côté frontend (guards) et — condition indispensable au bon fonctionnement du système — côté backend.

## État du projet

**Frontend Angular fonctionnel et structuré, mais sans backend.** Ce dépôt ne contient que le frontend. Il n'existe actuellement aucun serveur (le mock server qui permettait de tester l'authentification en local a été volontairement supprimé) : l'application ne peut donc pas être utilisée de bout en bout tant qu'un vrai backend — ou un nouveau mock — n'est pas mis à disposition sur les routes `/api/*` attendues (voir [Contrat d'API attendu](#contrat-dapi-attendu)).

Le code compile et se build sans erreur (`ng build`), les tests unitaires Karma/Jasmine passent, mais aucun scénario n'a pu être vérifié dans un navigateur réel avec un backend vivant.

## Sommaire

- [Fonctionnalités implémentées](#fonctionnalités-implémentées)
- [Architecture](#architecture)
- [Décisions techniques et justifications](#décisions-techniques-et-justifications)
- [Sécurité des dépendances](#sécurité-des-dépendances)
- [Conventions de code](#conventions-de-code)
- [Démarrage du projet](#démarrage-du-projet)
- [Internationalisation (i18n)](#internationalisation-i18n)
- [Contrat d'API attendu](#contrat-dapi-attendu)
- [Reste à faire](#reste-à-faire)

## Fonctionnalités implémentées

### Authentification et autorisation

- **Session par cookie HttpOnly** : `AuthService` (`core/auth/`) expose l'utilisateur courant via un signal (`currentUser`, `isAuthenticated`). Le JWT est déposé par le backend dans un cookie HttpOnly et n'est **jamais lu ni stocké côté Angular** (pas de `localStorage`/`sessionStorage`) — le cookie est transmis automatiquement par le navigateur.
- `credentialsInterceptor` force `withCredentials: true` sur chaque requête HTTP pour que ce cookie soit bien envoyé.
- `provideAppInitializer` appelle `AuthService.loadCurrentUser()` avant le démarrage de l'application, pour restaurer la session (ex. après un rechargement de page) sans jamais bloquer le boot de l'app si l'appel échoue.
- `errorInterceptor` centralise la réaction aux erreurs HTTP : 401 → nettoyage de la session locale et redirection vers `/login` (sauf pour la requête de restauration de session au démarrage, volontairement exemptée via `SKIP_AUTH_REDIRECT` pour ne pas casser le boot d'un utilisateur non connecté) ; 403 → message "Accès refusé" ; 500 → message générique, détails techniques journalés uniquement en mode développement (jamais en production).
- `authGuard` : bloque l'accès aux routes protégées si l'utilisateur n'est pas connecté.
- `roleGuard(role: string | string[])` : guard paramétrable, vérifie qu'au moins un des rôles requis est présent chez l'utilisateur connecté.
- `homeRedirectGuard` : route racine `/`, redirige vers `/dashboard` ou `/login` selon l'état de connexion.
- **Important** : ces guards et le masquage de boutons/liens selon le rôle ne sont que des garde-fous côté UI. Le backend doit systématiquement revalider l'authentification et l'autorisation sur chaque endpoint — un guard frontend contourné (appel direct à l'API) ne doit jamais aboutir à une action non autorisée côté serveur.

### Formulaires

- Formulaires réactifs (`ReactiveFormsModule`) avec validateurs personnalisés réutilisables dans `shared/validators/` : force du mot de passe, domaine d'email universitaire, correspondance de mots de passe, plage horaire valide.
- Page de connexion (`features/auth/login/`) au design soigné (mise en page deux colonnes desktop / une colonne mobile, variables SCSS centralisées), formulaire de connexion et d'inscription avec retours d'erreur par champ.

### Modules fonctionnels (`features/`)

Chaque module suit le même schéma : un service HTTP dédié, des routes protégées par `authGuard` (+ `roleGuard` sur les actions réservées), et un scoping des données côté service qui ne fait jamais confiance à un identifiant fourni par le frontend pour restreindre l'accès (c'est au backend de garantir qu'un utilisateur ne reçoit que ses propres données).

| Module | Rôles | Contenu |
|---|---|---|
| `dashboard` | tous | Widgets indépendants par rôle (étudiant : évaluations à venir, notifications ; enseignant : cours, notes à saisir ; admin : taux de réussite, effectifs) |
| `grades` | tous / teacher+admin | Consultation des notes, édition réservée teacher/admin, **export PDF du bulletin** (jsPDF, import dynamique) limité au bulletin de l'utilisateur connecté pour un étudiant |
| `schedule` | tous / admin | Emploi du temps consultable par tous, création/modification de créneaux réservée admin, détection de conflit (salle/enseignant) côté client — le backend doit revalider pour éviter une course entre deux admins |
| `library` | tous / teacher+admin | Consultation et téléchargement pour tous, upload réservé teacher/admin, restrictions de type (`.pdf`, `.docx`) et de taille (10 Mo) appliquées côté frontend **et devant être revalidées côté backend**, barre de progression d'upload |
| `messaging` | tous | Messagerie interne, historique via HTTP, messages temps réel via WebSocket (`messaging-socket.service.ts`), scoping strictement côté session (aucun identifiant utilisateur transmis par le frontend) |
| `payments` | tous / admin | Historique des paiements (étudiant : les siens ; admin : vue globale), **aucune saisie de carte bancaire dans Angular** — le paiement redirige entièrement vers le formulaire hébergé d'un prestataire externe |
| `students` | admin | CRUD étudiants, liste paginée avec recherche, désactivation de compte, **export Excel** (xlsx, import dynamique) |
| `teachers` | admin | CRUD enseignants (matières assignées, statut), désactivation de compte |

### Notifications temps réel

Deux mécanismes distincts, à ne pas confondre :

- `shared/services/notification.service.ts` : store de toasts UI (bannière globale), sans aucune connexion réseau — utilisé par `errorInterceptor` pour afficher les messages d'erreur.
- `core/realtime/realtime-notifications.service.ts` : connexion WebSocket pour les notifications applicatives (nouvelle note, nouveau message). Le JWT de session étant HttpOnly (illisible en JS), la connexion WebSocket est authentifiée via un **ticket à usage unique** obtenu au préalable par un appel HTTP classique (`AuthService.getWebSocketTicket()`), et non par le JWT lui-même.

### Thème clair/sombre et interface

- Angular Material (voir justification ci-dessous), thème Material 3 personnalisé (`mat.theme()`) déclinable clair/sombre via l'attribut `data-theme` sur `<html>`.
- `core/theme/theme.service.ts` : signal `light`/`dark`, persisté en `localStorage`, respecte `prefers-color-scheme` par défaut.
- `ShellComponent` (`app/shell/`) : shell applicatif responsive (toolbar + sidenav Material, bascule automatique selon la largeur d'écran), navigation vers tous les modules avec liens conditionnés par rôle, toggle de thème, déconnexion.
- **Couverture partielle** : la conversion vers Angular Material et le style "niveau production" ont été appliqués en profondeur sur le shell, la page de connexion, `grades` et `students`, comme démonstration du pattern à suivre. Les autres modules restent en HTML/SCSS simple mais fonctionnel — à convertir en suivant le même modèle si nécessaire.

### Internationalisation

- `@angular/localize`, locale source `fr`, locale cible `en` (voir [Internationalisation (i18n)](#internationalisation-i18n)).
- **Couverture partielle**, comme pour Material : le shell et les mêmes modules de démonstration (login, grades, students) sont entièrement marqués et traduits ; le reste de l'application est encore en texte français en dur.

### Tests

- Tests unitaires **Karma/Jasmine** (configuration par défaut d'Angular — voir décision ci-dessous) pour `AuthService` et `roleGuard`, couvrant les cas : utilisateur connecté avec le bon rôle, utilisateur non connecté, utilisateur connecté avec un rôle incorrect.
- Aucun test end-to-end (Playwright ou autre) n'a été écrit : un E2E couvrant réellement le parcours de connexion nécessite un backend (réel ou mock) contre lequel s'exécuter, qui n'existe plus dans ce dépôt.

## Architecture

```
src/app/
├── core/                 # Transverse à toute l'application
│   ├── auth/             # AuthService, modèle User
│   ├── guards/           # authGuard, roleGuard, homeRedirectGuard
│   ├── interceptors/     # credentialsInterceptor, errorInterceptor
│   ├── realtime/         # RealtimeNotificationsService (WebSocket notifications)
│   └── theme/            # ThemeService (signal clair/sombre)
├── features/             # Un dossier par domaine métier (pas par rôle)
│   ├── auth/             # Connexion, inscription
│   ├── dashboard/        # Widgets par rôle
│   ├── grades/           # Notes, export PDF
│   ├── library/          # Bibliothèque pédagogique
│   ├── messaging/        # Messagerie interne + WebSocket
│   ├── payments/         # Paiements (redirection prestataire)
│   ├── schedule/         # Emploi du temps
│   ├── students/         # Gestion des étudiants (admin), export Excel
│   └── teachers/         # Gestion des enseignants (admin)
├── shared/               # Réutilisable, sans logique métier propre
│   ├── components/       # Ex. bannière de notifications UI
│   ├── services/         # Ex. NotificationService (toasts)
│   └── validators/       # Validateurs de formulaires réactifs réutilisables
├── shell/                # Shell applicatif (toolbar + sidenav responsive)
├── app.config.ts         # Providers racine (HTTP, router, animations, initializer)
├── app.routes.ts         # Routing racine ; routes authentifiées nichées sous le shell
└── app.ts / app.html     # Composant racine (bannière de notifications + router-outlet)
```

Chaque route authentifiée est nichée sous une route parente unique portant `ShellComponent` (lazy-loadée) et `authGuard` ; seules les routes nécessitant un rôle spécifique ajoutent leur propre `roleGuard` en plus.

## Décisions techniques et justifications

| Décision | Raison |
|---|---|
| Karma/Jasmine conservé plutôt que Jest | Configuration par défaut d'Angular, déjà fonctionnelle ; une migration vers Jest a été testée puis explicitement annulée car elle n'apportait pas de valeur suffisante pour justifier l'écart avec l'outillage standard d'Angular. |
| `xlsx` (SheetJS) conservé malgré une vulnérabilité connue | Voir [Sécurité des dépendances](#sécurité-des-dépendances) pour le détail de l'analyse et de la décision. |
| Aucune saisie de numéro de carte bancaire dans Angular | Le paiement redirige entièrement vers le formulaire hébergé d'un prestataire externe (Stripe, PayDunya ou équivalent, à choisir côté backend). Évite toute obligation de conformité PCI-DSS sur le frontend. |
| JWT jamais stocké en `localStorage`/`sessionStorage` | Le token reste dans un cookie HttpOnly déposé par le backend, illisible en JavaScript — limite l'exposition en cas de faille XSS. Conséquence directe : l'authentification du canal WebSocket ne peut pas réutiliser le JWT directement (voir ticket à usage unique dans `RealtimeNotificationsService`). |
| Angular Material plutôt que PrimeNG | Maintenu par l'équipe Angular (compatibilité long terme garantie), système de theming Material 3 nativement conçu pour un thème clair/sombre, alignement direct avec le style déjà en place (standalone, signals). |
| Structure `features/` par domaine métier, pas par rôle | Un même module (ex. `grades`) sert plusieurs rôles avec des permissions différentes sur les mêmes données, plutôt que de dupliquer la logique dans des dossiers `student/`, `teacher/`, `admin/` séparés. |

## Sécurité des dépendances

État de `npm audit` à ce jour : **4 vulnérabilités (3 moderate, 1 high)**. Chacune a été examinée individuellement et sciemment acceptée — aucun correctif n'a été appliqué aveuglément, et `npm audit fix --force` n'a volontairement pas été exécuté (voir plus bas).

### `@hono/node-server` — modérée (path traversal via backslash encodé, Windows)

Dépendance **transitive**, introduite par la chaîne `@angular/cli → @modelcontextprotocol/sdk → @hono/node-server`. C'est une **devDependency uniquement** : elle ne fait partie ni du code applicatif, ni du bundle de production servi (par nginx ou équivalent) — elle n'existe que dans l'outillage de build/CLI utilisé en local.

**Décision : risque accepté.** Le correctif proposé par `npm audit fix --force` imposerait une migration vers `@angular/cli@21`, une montée de version majeure non justifiée à ce stade pour une faille qui n'atteint jamais le runtime de production.

### `xlsx` (SheetJS) — haute (Prototype Pollution + ReDoS)

**Aucun correctif disponible** sur le registre npm (SheetJS ne publie plus ses correctifs de sécurité que sur son propre CDN, hors du registre officiel).

Les deux failles s'exploitent au **parsing** d'un fichier `.xlsx` fourni par un utilisateur (contenu malveillant interprété à la lecture). Le projet n'utilise `xlsx` que pour **générer** des exports (`XLSX.utils.json_to_sheet` / `XLSX.writeFile`, voir `features/students/students-excel.util.ts`) — il ne lit et ne parse jamais de fichier importé. Le vecteur d'exploitation principal ne s'applique donc pas à l'usage actuel du projet.

**Décision : risque accepté**, à réévaluer immédiatement si une fonctionnalité d'import de fichier Excel est ajoutée un jour — le calcul de risque change entièrement dès qu'un fichier externe est parsé.

### Ce qui n'a volontairement pas été fait

`npm audit fix --force` a été écarté : il installerait des versions majeures incompatibles (`@angular/cli@21` notamment) sans rapport avec un besoin réel du projet, pour un gain de sécurité nul côté production (`@hono/node-server` est une devDependency) ou déjà couvert par l'analyse d'usage ci-dessus (`xlsx`).

## Conventions de code

- **Structure** `core/` (transverse) / `shared/` (réutilisable, sans logique métier) / `features/` (un dossier par domaine).
- **Composants standalone uniquement** — aucun `NgModule` dans le code applicatif.
- **Signals pour l'état** (`signal`, `computed`, `effect`) plutôt que des `BehaviorSubject` pour l'état des services et composants.
- **Nouveau flux de contrôle** (`@if`, `@for`, `@switch`) plutôt que `*ngIf`/`*ngFor`.
- **Guards sur toute route sensible**, avec ce principe non négociable : un guard frontend est une commodité UX, jamais une garantie de sécurité — **toute autorisation doit être revérifiée côté backend** sur chaque endpoint concerné.
- **Aucune donnée d'authentification en `localStorage`/`sessionStorage`.**
- **Scoping des données côté service** : ne jamais récupérer un ensemble de données plus large que nécessaire pour le filtrer côté client ; passer les identifiants de portée (ex. `studentId`) à l'API et laisser le backend garantir l'autorisation réelle.
- **Chargement différé (`loadComponent`)** pour toutes les routes de fonctionnalités, y compris le shell applicatif lui-même (ne doit jamais alourdir le bundle initial chargé avant même une simple page de connexion).

## Démarrage du projet

```bash
npm install
npm start
```

L'application est accessible sur `http://localhost:4200/`. **Sans backend actif répondant sur `/api/*`, l'écran de connexion s'affichera mais aucune authentification ne pourra aboutir.**

### Build de production

```bash
npm run build
```

### Tests unitaires

```bash
npm test
```

## Internationalisation (i18n)

```bash
# Extraire les chaînes traduisibles marquées `i18n="@@id"` dans le code
npm run extract-i18n

# Build localisé (génère dist/.../browser/fr et dist/.../browser/en)
npm run build:i18n
```

Locale source : `fr` (texte du code directement en français). Traductions anglaises dans `src/locale/messages.en.xlf`. Pour étendre la couverture à un nouveau module : ajouter les attributs `i18n="@@id"` sur le texte statique des templates et `$localize` sur les messages générés en TypeScript, relancer `npm run extract-i18n`, puis compléter `messages.en.xlf` avec les nouvelles unités de traduction.

## Contrat d'API attendu

Le frontend suppose l'existence des endpoints suivants (aucun n'est actuellement servi par ce dépôt) :

- `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `GET /api/auth/ws-ticket`
- `GET/POST/PUT/PATCH /api/grades*`, `/api/schedule*`, `/api/library*`, `/api/messaging*`, `/api/payments*`, `/api/students*`, `/api/teachers*`, `/api/dashboard/*`
- Un canal WebSocket sur `/api/notifications/ws` (authentifié par le ticket ci-dessus) et un pour la messagerie interne

Un backend (ou un mock reproduisant ce contrat) est nécessaire pour toute vérification fonctionnelle réelle.

## Reste à faire

- **Backend** : aucun serveur n'existe actuellement ; l'application ne peut pas fonctionner de bout en bout tant qu'un backend (ou un nouveau mock) ne sert pas le contrat d'API ci-dessus.
- **Tests end-to-end (Playwright)** : non écrits, bloqués tant qu'un backend n'est pas disponible pour s'exécuter contre un environnement réel.
- **Audit de sécurité** complet (au-delà des vérifications ponctuelles déjà faites au fil du développement).
- **Dockerisation et CI/CD.**
- **Documentation finale** utilisateur/exploitation.
- **Étendre la couverture Material/i18n** aux modules qui n'ont pas encore été convertis (voir les notes de couverture partielle plus haut).
