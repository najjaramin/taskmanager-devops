# Architecture TaskManager

Le projet utilise une architecture composee de trois microservices.

## Composants

- Frontend Next.js : port 3000
- Auth Service : port 3001
- Task Service : port 3002
- Notification Service : port 3003
- PostgreSQL : port 5432

## Communication

Le frontend transmet les requetes HTTP aux microservices.
Auth Service genere les tokens JWT.
Task Service verifie les tokens et gere les taches.
Notification Service enregistre les notifications.
Task Service communique avec Notification Service via HTTP.

## Persistance

Chaque microservice utilise sa propre base de donnees :
auth_db, task_db et notification_db.

## Strategie Git

La branche main contient la version stable.
Les modifications sont effectuees sur des branches courtes
puis integrees via des Pull Requests.

