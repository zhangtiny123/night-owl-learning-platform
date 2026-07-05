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

## Amazon EKS

The same bundle is ready for Amazon EKS through `kubectl apply -k infra/k8s` after the cluster and managed node group are provisioned by `infra/terraform/main.tf`.

- `infra/terraform/main.tf` defines the `aws_eks_cluster.platform` control plane and `aws_eks_node_group.application` managed node group for REQ-419.
- `infra/k8s/ingress.yaml` uses the AWS Load Balancer Controller `alb` ingress class and HTTPS listener annotations.
- `infra/k8s/service-accounts.yaml` documents service accounts for EKS workload identity. Replace the example `eks.amazonaws.com/role-arn` annotation with the environment-specific IAM role ARN during deployment.
