# TaskManager - Monitoring et Observabilité

## Architecture

- Prometheus : collecte et stockage des métriques Kubernetes.
- Grafana : visualisation des métriques.
- Alertmanager : réception et gestion des alertes.
- Node Exporter : métriques des machines.
- Kube State Metrics : état des ressources Kubernetes.

## Installation

Le monitoring est installé avec Helm dans le namespace monitoring.

```bash
sudo helm repo add prometheus-community \
  https://prometheus-community.github.io/helm-charts

sudo helm repo update

sudo k3s kubectl create namespace monitoring
```

Avant installation, créer le Secret grafana-admin avec les
clés admin-user et admin-password, sans publier le mot de passe
dans Git. Si le Secret existe déjà, le conserver.

```bash
sudo helm --kubeconfig /etc/rancher/k3s/k3s.yaml \
  upgrade --install monitoring \
  prometheus-community/kube-prometheus-stack \
  --namespace monitoring \
  --version "$(cat monitoring/chart-version.txt)" \
  -f monitoring/values.yaml
```

## Vérification

```bash
sudo k3s kubectl get pods -n monitoring
sudo k3s kubectl get pvc -n monitoring
```

## Accès aux interfaces

Depuis le serveur, lancer les port-forwards dans des
terminaux séparés.

```bash
sudo k3s kubectl port-forward -n monitoring \
  svc/monitoring-grafana 3005:80
```

```bash
sudo k3s kubectl port-forward -n monitoring \
  svc/monitoring-kube-prometheus-prometheus 9090:9090
```

```bash
sudo k3s kubectl port-forward -n monitoring \
  svc/monitoring-kube-prometheus-alertmanager 9093:9093
```

Depuis la machine physique, utiliser un tunnel SSH :

```bash
ssh -N \
  -L 3005:127.0.0.1:3005 \
  -L 9090:127.0.0.1:9090 \
  -L 9093:127.0.0.1:9093 \
  amin@192.168.30.187
```

- Grafana : http://localhost:3005
- Prometheus : http://localhost:9090
- Alertmanager : http://localhost:9093

## Dashboard personnalisé

Importer le fichier taskmanager-dashboard.json dans Grafana
et sélectionner la datasource Prometheus.

Le dashboard contient quatre indicateurs :

- Nombre de Pods Running.
- Consommation CPU par Pod.
- Consommation mémoire par Pod.
- Nombre de redémarrages des conteneurs.

## Alerting

```bash
sudo k3s kubectl apply \
  -f monitoring/taskmanager-rules.yaml
```

Une alerte critique est déclenchée lorsqu'un Deployment
TaskManager possède moins de replicas disponibles que prévu
pendant deux minutes.

## Validation

- 21 targets Prometheus accessibles lors de la validation.
- 7 Pods TaskManager en état Running lors du test.
- Dashboard Grafana fonctionnel.
- Déclenchement d'une alerte temporaire avec vector(1) dans Prometheus.

## Limites

Les métriques actuelles concernent principalement
l'infrastructure Kubernetes. Aucune notification externe
par email ou Slack n'est configurée.
