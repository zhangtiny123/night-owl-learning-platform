# Kubernetes deployment

Create the PostgreSQL secret in the `night-owl` namespace before applying the workload bundle. Use cluster-managed values; do not commit real credentials.

```sh
kubectl apply -f infra/k8s/namespace.yaml
kubectl create secret generic night-owl-postgres \
  --namespace night-owl \
  --from-literal=database=night_owl \
  --from-literal=host=postgres.example.internal \
  --from-literal=username=night_owl \
  --from-literal=password='<replace-with-cluster-secret>'
kubectl apply -k infra/k8s
```

`secrets.example.yaml` documents the required keys for external secret managers and review environments.
