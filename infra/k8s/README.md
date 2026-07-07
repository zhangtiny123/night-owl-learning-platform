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

## AWS Secrets Manager

`infra/k8s/external-secrets.yaml` implements REQ-423 with the External Secrets Operator and AWS Secrets Manager. The bundle defines a `ClusterSecretStore` backed by AWS Secrets Manager and `ExternalSecret` resources that materialize the Kubernetes Secrets already consumed by `api-deployment.yaml`.

Before applying the bundle in EKS, install the External Secrets Operator CRDs and bind the `night-owl-api` service account to an IAM role with read access to the `/night-owl/*` secret paths. `infra/terraform/main.tf` exports `secrets_manager_trace` and creates the AWS Secrets Manager placeholder records plus a least-privilege read policy for the runtime secret paths.

## Argo CD GitOps

`infra/gitops/argocd-application.yaml` defines the REQ-421 Argo CD GitOps workflow for the same Kubernetes bundle. Apply it to a cluster with Argo CD installed after updating the `repoURL` if the repository remote differs:

```sh
kubectl apply -f infra/gitops/argocd-application.yaml
```

The Argo CD Application syncs `infra/k8s` into the `night-owl` namespace with automated prune and self-heal. It does not contain cluster credentials or runtime secrets.

## Amazon EKS

The same bundle is ready for Amazon EKS through `kubectl apply -k infra/k8s` after the cluster and managed node group are provisioned by `infra/terraform/main.tf`.

- `infra/terraform/main.tf` defines the `aws_eks_cluster.platform` control plane and `aws_eks_node_group.application` managed node group for REQ-419.
- `infra/k8s/ingress.yaml` uses the AWS Load Balancer Controller `alb` ingress class and HTTPS listener annotations.
- `infra/k8s/service-accounts.yaml` documents service accounts for EKS workload identity. Replace the example `eks.amazonaws.com/role-arn` annotation with the environment-specific IAM role ARN during deployment.
