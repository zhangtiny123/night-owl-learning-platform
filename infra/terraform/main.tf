terraform {
  required_version = ">= 1.8.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

locals {
  service_names = toset(["api", "web"])
  runtime_secret_paths = toset([
    "/night-owl/event-bus",
    "/night-owl/object-storage",
    "/night-owl/observability",
    "/night-owl/postgres",
    "/night-owl/redis"
  ])
}

resource "aws_ecs_cluster" "platform" {
  name = var.project_name
}

data "aws_iam_policy_document" "eks_cluster_assume_role" {
  statement {
    actions = ["sts:AssumeRole"]
    effect  = "Allow"

    principals {
      type        = "Service"
      identifiers = ["eks.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "eks_cluster" {
  name               = "${var.project_name}-eks-cluster"
  assume_role_policy = data.aws_iam_policy_document.eks_cluster_assume_role.json
}

resource "aws_iam_role_policy_attachment" "eks_cluster_policy" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEKSClusterPolicy"
  role       = aws_iam_role.eks_cluster.name
}

resource "aws_eks_cluster" "platform" {
  name     = var.project_name
  role_arn = aws_iam_role.eks_cluster.arn
  version  = var.eks_cluster_version

  vpc_config {
    endpoint_private_access = true
    endpoint_public_access  = false
    subnet_ids              = var.eks_subnet_ids
  }

  depends_on = [aws_iam_role_policy_attachment.eks_cluster_policy]
}

data "aws_iam_policy_document" "eks_node_assume_role" {
  statement {
    actions = ["sts:AssumeRole"]
    effect  = "Allow"

    principals {
      type        = "Service"
      identifiers = ["ec2.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "eks_node_group" {
  name               = "${var.project_name}-eks-node-group"
  assume_role_policy = data.aws_iam_policy_document.eks_node_assume_role.json
}

resource "aws_iam_role_policy_attachment" "eks_worker_node_policy" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEKSWorkerNodePolicy"
  role       = aws_iam_role.eks_node_group.name
}

resource "aws_iam_role_policy_attachment" "eks_cni_policy" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEKS_CNI_Policy"
  role       = aws_iam_role.eks_node_group.name
}

resource "aws_iam_role_policy_attachment" "eks_container_registry_policy" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonEC2ContainerRegistryReadOnly"
  role       = aws_iam_role.eks_node_group.name
}

resource "aws_eks_node_group" "application" {
  cluster_name    = aws_eks_cluster.platform.name
  instance_types  = var.eks_node_instance_types
  node_group_name = "${var.project_name}-application"
  node_role_arn   = aws_iam_role.eks_node_group.arn
  subnet_ids      = var.eks_subnet_ids

  scaling_config {
    desired_size = var.eks_node_desired_size
    max_size     = var.eks_node_max_size
    min_size     = var.eks_node_min_size
  }

  depends_on = [
    aws_iam_role_policy_attachment.eks_worker_node_policy,
    aws_iam_role_policy_attachment.eks_cni_policy,
    aws_iam_role_policy_attachment.eks_container_registry_policy
  ]
}

resource "aws_ecr_repository" "service_images" {
  for_each = local.service_names

  name                 = "${var.project_name}-${each.key}"
  image_tag_mutability = "IMMUTABLE"

  image_scanning_configuration {
    scan_on_push = true
  }
}

resource "aws_s3_bucket" "learning_artifacts" {
  bucket = var.artifact_bucket_name
}

resource "aws_s3_bucket_versioning" "learning_artifacts" {
  bucket = aws_s3_bucket.learning_artifacts.id

  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "learning_artifacts" {
  bucket = aws_s3_bucket.learning_artifacts.id

  rule {
    id     = "night-owl-artifact-retention"
    status = "Enabled"

    filter {}

    expiration {
      days = var.artifact_retention_days
    }

    noncurrent_version_expiration {
      newer_noncurrent_versions = 2
      noncurrent_days           = var.artifact_noncurrent_retention_days
    }
  }

  depends_on = [aws_s3_bucket_versioning.learning_artifacts]
}

resource "aws_s3_bucket_server_side_encryption_configuration" "learning_artifacts" {
  bucket = aws_s3_bucket.learning_artifacts.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_public_access_block" "learning_artifacts" {
  bucket = aws_s3_bucket.learning_artifacts.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_sns_topic" "platform_events" {
  name = var.event_bus_topic_name
}

resource "aws_sqs_queue" "platform_events" {
  name                      = var.event_bus_queue_name
  message_retention_seconds = var.event_bus_message_retention_seconds
  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.platform_events_dead_letter.arn
    maxReceiveCount     = var.event_bus_max_receive_count
  })
  visibility_timeout_seconds = var.event_bus_visibility_timeout_seconds
}

resource "aws_sqs_queue" "platform_events_dead_letter" {
  name                      = var.event_bus_dead_letter_queue_name
  message_retention_seconds = var.event_bus_message_retention_seconds
}

resource "aws_sns_topic_subscription" "platform_events_queue" {
  topic_arn = aws_sns_topic.platform_events.arn
  protocol  = "sqs"
  endpoint  = aws_sqs_queue.platform_events.arn
}

data "aws_iam_policy_document" "platform_events_queue" {
  statement {
    actions = ["sqs:SendMessage"]
    effect  = "Allow"

    principals {
      type        = "Service"
      identifiers = ["sns.amazonaws.com"]
    }

    resources = [aws_sqs_queue.platform_events.arn]

    condition {
      test     = "ArnEquals"
      variable = "aws:SourceArn"
      values   = [aws_sns_topic.platform_events.arn]
    }
  }
}

resource "aws_sqs_queue_policy" "platform_events" {
  queue_url = aws_sqs_queue.platform_events.id
  policy    = data.aws_iam_policy_document.platform_events_queue.json
}

resource "aws_db_instance" "primary_transactional" {
  count = var.database_engine == "postgres" ? 1 : 0

  allocated_storage       = 20
  backup_retention_period = var.database_backup_retention_days
  backup_window           = "03:00-04:00"
  copy_tags_to_snapshot   = true
  db_name                 = var.postgres_database_name
  deletion_protection     = var.enable_deletion_protection
  engine                  = "postgres"
  engine_version          = var.postgres_engine_version
  identifier              = "${var.project_name}-postgres"
  instance_class          = var.postgres_instance_class
  password                = var.postgres_password
  skip_final_snapshot     = false
  storage_encrypted       = true
  username                = var.postgres_username
  vpc_security_group_ids  = var.postgres_security_group_ids
}

resource "aws_rds_cluster" "primary_transactional_aurora" {
  count = var.database_engine == "aurora-postgresql" ? 1 : 0

  backup_retention_period = var.database_backup_retention_days
  cluster_identifier      = "${var.project_name}-aurora-postgres"
  copy_tags_to_snapshot   = true
  database_name           = var.postgres_database_name
  deletion_protection     = var.enable_deletion_protection
  engine                  = "aurora-postgresql"
  engine_version          = var.aurora_postgres_engine_version
  master_password         = var.postgres_password
  master_username         = var.postgres_username
  skip_final_snapshot     = false
  storage_encrypted       = true
  vpc_security_group_ids  = var.postgres_security_group_ids
}

resource "aws_rds_cluster_instance" "primary_transactional_aurora" {
  count = var.database_engine == "aurora-postgresql" ? var.aurora_cluster_instance_count : 0

  cluster_identifier = aws_rds_cluster.primary_transactional_aurora[0].id
  engine             = aws_rds_cluster.primary_transactional_aurora[0].engine
  engine_version     = aws_rds_cluster.primary_transactional_aurora[0].engine_version
  identifier         = "${var.project_name}-aurora-postgres-${count.index + 1}"
  instance_class     = var.aurora_postgres_instance_class
}

resource "aws_elasticache_subnet_group" "redis" {
  name       = "${var.project_name}-redis"
  subnet_ids = var.redis_subnet_ids
}

resource "aws_elasticache_replication_group" "redis" {
  automatic_failover_enabled = var.redis_num_cache_clusters > 1
  description                = "Redis cache and workflow broker for ${var.project_name}"
  engine                     = "redis"
  engine_version             = var.redis_engine_version
  node_type                  = var.redis_node_type
  num_cache_clusters         = var.redis_num_cache_clusters
  port                       = 6379
  replication_group_id       = "${var.project_name}-redis"
  security_group_ids         = var.redis_security_group_ids
  subnet_group_name          = aws_elasticache_subnet_group.redis.name
  transit_encryption_enabled = true
  at_rest_encryption_enabled = true
}

resource "aws_cloudwatch_log_group" "service_logs" {
  for_each = local.service_names

  name              = "/aws/ecs/${var.project_name}/${each.key}"
  retention_in_days = var.log_retention_days

  tags = {
    Project          = var.project_name
    Trace            = "REQ-424:cloudwatch-logs"
    ValidationTrace  = "REQ-424:target-validation"
    MetricsCompanion = "Prometheus"
  }
}

resource "aws_wafv2_web_acl" "edge" {
  name        = "${var.project_name}-edge"
  description = "REQ-425 WAF and rate limiting for public Night Owl ingress."
  scope       = "REGIONAL"

  default_action {
    allow {}
  }

  rule {
    name     = "AWSManagedRulesCommonRuleSet"
    priority = 10

    override_action {
      none {}
    }

    statement {
      managed_rule_group_statement {
        name        = "AWSManagedRulesCommonRuleSet"
        vendor_name = "AWS"
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name                = "${var.project_name}-common-rules"
      sampled_requests_enabled   = true
    }
  }

  rule {
    name     = "AWSManagedRulesKnownBadInputsRuleSet"
    priority = 20

    override_action {
      none {}
    }

    statement {
      managed_rule_group_statement {
        name        = "AWSManagedRulesKnownBadInputsRuleSet"
        vendor_name = "AWS"
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name                = "${var.project_name}-known-bad-inputs"
      sampled_requests_enabled   = true
    }
  }

  rule {
    name     = "PerClientRateLimit"
    priority = 30

    action {
      block {}
    }

    statement {
      rate_based_statement {
        aggregate_key_type = "IP"
        limit              = var.waf_rate_limit_requests_per_5_minutes
      }
    }

    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name                = "${var.project_name}-rate-limit"
      sampled_requests_enabled   = true
    }
  }

  tags = {
    Project         = var.project_name
    Trace           = "REQ-425:waf-managed-rule-protection"
    RateLimitTrace  = "REQ-425:edge-rate-limiting"
    ValidationTrace = "REQ-425:target-validation"
  }

  visibility_config {
    cloudwatch_metrics_enabled = true
    metric_name                = "${var.project_name}-edge-waf"
    sampled_requests_enabled   = true
  }
}

resource "aws_wafv2_web_acl_association" "public_alb" {
  count = var.public_alb_arn == null ? 0 : 1

  resource_arn = var.public_alb_arn
  web_acl_arn  = aws_wafv2_web_acl.edge.arn
}

resource "aws_secretsmanager_secret" "runtime" {
  for_each = local.runtime_secret_paths

  name                    = each.key
  recovery_window_in_days = var.secrets_manager_recovery_window_days

  tags = {
    Project = var.project_name
    Trace   = "REQ-423:aws-secrets-manager"
  }
}

data "aws_iam_policy_document" "runtime_secret_read" {
  statement {
    actions = [
      "secretsmanager:DescribeSecret",
      "secretsmanager:GetSecretValue"
    ]
    effect    = "Allow"
    resources = [for secret in aws_secretsmanager_secret.runtime : secret.arn]
  }
}

resource "aws_iam_policy" "runtime_secret_read" {
  name        = "${var.project_name}-runtime-secret-read"
  description = "Allows Night Owl runtime workloads to read REQ-423 AWS Secrets Manager records."
  policy      = data.aws_iam_policy_document.runtime_secret_read.json
}

output "aws_compatible_infrastructure_trace" {
  value = {
    artifact_bucket   = aws_s3_bucket.learning_artifacts.id
    compute_cluster   = aws_ecs_cluster.platform.name
    container_repos   = { for name, repo in aws_ecr_repository.service_images : name => repo.name }
    database_endpoint = var.database_engine == "aurora-postgresql" ? aws_rds_cluster.primary_transactional_aurora[0].endpoint : aws_db_instance.primary_transactional[0].address
    event_bus_topic   = aws_sns_topic.platform_events.name
    event_queue       = aws_sqs_queue.platform_events.name
    log_groups        = { for name, logs in aws_cloudwatch_log_group.service_logs : name => logs.name }
    postgres_engine   = var.database_engine
    redis_endpoint    = aws_elasticache_replication_group.redis.primary_endpoint_address
    trace             = "REQ-379:aws-compatible-infrastructure"
  }
}

output "aws_trace" {
  value = {
    provider        = "hashicorp/aws"
    region          = var.aws_region
    compute_cluster = aws_ecs_cluster.platform.name
    eks_cluster     = aws_eks_cluster.platform.name
    eks_node_group  = aws_eks_node_group.application.node_group_name
    container_repos = { for name, repo in aws_ecr_repository.service_images : name => repo.name }
    data_services = [
      var.database_engine == "aurora-postgresql" ? "Amazon Aurora PostgreSQL" : "Amazon RDS PostgreSQL",
      "Amazon ElastiCache for Redis",
      "Amazon S3"
    ]
    event_services = [
      aws_sns_topic.platform_events.name,
      aws_sqs_queue.platform_events.name
    ]
    observability_log_groups = { for name, logs in aws_cloudwatch_log_group.service_logs : name => logs.name }
    trace                    = "REQ-417:aws"
    validation_trace         = "REQ-417:target-validation"
  }
}

output "waf_rate_limiting_trace" {
  value = {
    web_acl_name      = aws_wafv2_web_acl.edge.name
    web_acl_arn       = aws_wafv2_web_acl.edge.arn
    managed_rules     = ["AWSManagedRulesCommonRuleSet", "AWSManagedRulesKnownBadInputsRuleSet"]
    rate_limit_window = "5 minutes"
    rate_limit        = var.waf_rate_limit_requests_per_5_minutes
    alb_association   = var.public_alb_arn == null ? "set public_alb_arn to associate" : "associated"
    trace             = "REQ-425:waf-managed-rule-protection"
    rate_limit_trace  = "REQ-425:edge-rate-limiting"
    validation_trace  = "REQ-425:target-validation"
  }
}

output "kubernetes_eks_trace" {
  value = {
    cluster_name     = aws_eks_cluster.platform.name
    cluster_version  = aws_eks_cluster.platform.version
    endpoint_private = true
    managed_node_group = {
      instance_types = aws_eks_node_group.application.instance_types
      name           = aws_eks_node_group.application.node_group_name
    }
    manifest_bundle  = "infra/k8s/kustomization.yaml"
    trace            = "REQ-419:kubernetes-eks"
    validation_trace = "REQ-419:target-validation"
  }
}

output "terraform_trace" {
  value = {
    configuration_files = [
      "infra/terraform/main.tf",
      "infra/terraform/variables.tf"
    ]
    managed_resources = [
      "aws_cloudwatch_log_group.service_logs",
      "aws_db_instance.primary_transactional",
      "aws_ecr_repository.service_images",
      "aws_ecs_cluster.platform",
      "aws_eks_cluster.platform",
      "aws_eks_node_group.application",
      "aws_elasticache_replication_group.redis",
      "aws_rds_cluster.primary_transactional_aurora",
      "aws_s3_bucket.learning_artifacts",
      "aws_sns_topic.platform_events",
      "aws_sqs_queue.platform_events",
      "aws_sqs_queue.platform_events_dead_letter"
    ]
    provider         = "hashicorp/aws"
    required_version = ">= 1.8.0"
    trace            = "REQ-420:terraform"
    validation_trace = "REQ-420:target-validation"
  }
}

output "s3_compatible_object_storage_trace" {
  value = {
    addressing_style = var.artifact_object_storage_addressing_style
    bucket           = aws_s3_bucket.learning_artifacts.id
    endpoint_url     = var.artifact_object_storage_endpoint_url
    region           = var.artifact_object_storage_region
    trace            = "REQ-413:s3-compatible-object-storage"
    validation_trace = "REQ-413:target-validation"
  }
}

output "sns_sqs_event_bus_trace" {
  value = {
    provider               = "sns-sqs"
    dead_letter_queue_name = aws_sqs_queue.platform_events_dead_letter.name
    max_receive_count      = var.event_bus_max_receive_count
    queue_name             = aws_sqs_queue.platform_events.name
    region                 = var.aws_region
    subscription_arn       = aws_sns_topic_subscription.platform_events_queue.arn
    topic_name             = aws_sns_topic.platform_events.name
    trace                  = "REQ-414:sns-sqs-event-bus"
    retry_trace            = "REQ-608:integration-event-retries"
    failure_trace          = "REQ-608:integration-event-dead-letter-queue"
    validation_trace       = "REQ-608:target-validation"
  }
}

output "secrets_manager_trace" {
  value = {
    provider         = "AWS Secrets Manager"
    secret_paths     = sort(tolist(local.runtime_secret_paths))
    kubernetes_store = "infra/k8s/external-secrets.yaml#night-owl-aws-secrets-manager"
    runtime_policy   = aws_iam_policy.runtime_secret_read.name
    workload_secrets = [
      "night-owl-event-bus",
      "night-owl-object-storage",
      "night-owl-observability",
      "night-owl-postgres",
      "night-owl-redis"
    ]
    trace            = "REQ-423:aws-secrets-manager"
    validation_trace = "REQ-423:target-validation"
  }
}

output "cloudwatch_prometheus_observability_trace" {
  value = {
    log_provider                 = "CloudWatch"
    log_groups                   = { for name, logs in aws_cloudwatch_log_group.service_logs : name => logs.name }
    metrics_provider             = "Prometheus"
    metrics_exporter_config_path = "infra/docker/otel-collector.yaml#exporters.prometheus"
    trace                        = "REQ-424:cloudwatch-logs"
    equivalent_trace             = "REQ-424:prometheus-metrics"
    validation_trace             = "REQ-424:target-validation"
  }
}

output "infrastructure_as_code_trace" {
  value = {
    managed_by = "terraform"
    resources = [
      "aws_cloudwatch_log_group.service_logs",
      "aws_db_instance.primary_transactional",
      "aws_elasticache_replication_group.redis",
      "aws_elasticache_subnet_group.redis",
      "aws_sns_topic.platform_events",
      "aws_sns_topic_subscription.platform_events_queue",
      "aws_sqs_queue.platform_events",
      "aws_sqs_queue_policy.platform_events",
      "aws_rds_cluster.primary_transactional_aurora",
      "aws_rds_cluster_instance.primary_transactional_aurora",
      "aws_ecr_repository.service_images",
      "aws_ecs_cluster.platform",
      "aws_eks_cluster.platform",
      "aws_eks_node_group.application",
      "aws_s3_bucket.learning_artifacts"
    ]
    trace = "REQ-382:terraform-provisioning"
  }
}
