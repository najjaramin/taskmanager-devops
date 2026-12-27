# TaskManager DevOps

Projet semestriel Master DevOps & Cloud.

## Architecture

- Frontend : Next.js (3000)
- Auth Service : Express (3001)
- Task Service : Express (3002)
- Notification Service : Express (3003)
- PostgreSQL : trois bases de donnees independantes

## Tests automatises

- Auth Service : 5 tests
- Task Service : 6 tests
- Notification Service : 6 tests

## Objectif DevOps

Automatiser le build, les tests, la conteneurisation,
le scan de securite, le deploiement Kubernetes,
le GitOps et la supervision.

Les fichiers .env contenant les secrets sont exclus de Git.
# taskmanager-devops

## GitOps deployment

Jenkins publishes validated Docker images and updates the gitops branch.
Argo CD synchronizes the Kubernetes manifests automatically.
