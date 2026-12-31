## Dockerisation de l'application

L'application Gestion de Stock utilise Docker et Docker Compose pour faciliter son installation, son exécution et son déploiement.

### Architecture Docker

| Service | Technologie | Port local |
|---|---|---|
| Frontend | React + Nginx | 8081 |
| Backend | Spring Boot + Java 21 | 8080 |
| Base de données | MySQL 8.4 | Interne uniquement |

Les trois services communiquent à travers le réseau Docker `gestionstock-network`.

Les données MySQL sont conservées dans le volume persistant `gestionstock_mysql_data`.

### Prérequis

- Git
- Docker
- Docker Compose

### Configuration

Créer le fichier `.env` à partir du fichier `.env.example` :

```powershell
Copy-Item .env.example .env
```

Renseigner les variables d'environnement nécessaires, notamment les identifiants MySQL et la clé secrète JWT encodée en Base64.

Le fichier `.env` contient des informations sensibles et ne doit pas être envoyé sur GitHub.

### Initialisation de l'infrastructure

Lors d'une première installation, créer le réseau et le volume Docker s'ils n'existent pas :

```bash
docker network create gestionstock-network
docker volume create gestionstock_mysql_data
```

### Démarrage de l'application

```bash
docker compose up -d --build
```

Lors d'une première installation sur une base vide, renseigner également les variables d'initialisation du compte administrateur dans le fichier `.env`.

### Accès à l'application

- Frontend : http://localhost:8081
- Backend : http://localhost:8080
- Healthcheck : http://localhost:8080/actuator/health

### Commandes utiles

| Commande | Description |
|---|---|
| `docker compose ps` | Afficher les services |
| `docker compose logs -f` | Consulter les logs |
| `docker compose stop` | Arrêter les services |
| `docker compose start` | Redémarrer les services arrêtés |
| `docker compose down` | Supprimer les conteneurs |
| `docker compose up -d --build` | Construire et démarrer les services |
| `docker compose config --quiet` | Valider la configuration |
| `docker stats` | Observer les ressources utilisées |

### Persistance des données

Le volume MySQL est déclaré comme volume externe dans Docker Compose. Les données sont ainsi conservées lors de la suppression et de la recréation des conteneurs.

Des sauvegardes SQL régulières doivent également être réalisées.

### Sécurité et disponibilité

- Externalisation des configurations et des secrets.
- Protection du fichier `.env` avec `.gitignore`.
- Communication interne entre les conteneurs.
- Absence d'exposition directe du port MySQL.
- Healthchecks MySQL et Spring Boot.
- Gestion de l'ordre de démarrage des services.
- Reverse proxy Nginx.
- Construction des images avec des Dockerfiles multi-stage.

<!-- Test du déclenchement automatique Jenkins via Poll SCM. -->
<!-- CI/CD validation test -->
