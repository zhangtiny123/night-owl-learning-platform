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
}

resource "aws_ecs_cluster" "platform" {
  name = var.project_name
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

  allocated_storage      = 20
  db_name                = var.postgres_database_name
  deletion_protection    = var.enable_deletion_protection
  engine                 = "postgres"
  engine_version         = var.postgres_engine_version
  identifier             = "${var.project_name}-postgres"
  instance_class         = var.postgres_instance_class
  password               = var.postgres_password
  skip_final_snapshot    = false
  username               = var.postgres_username
  vpc_security_group_ids = var.postgres_security_group_ids
}

resource "aws_rds_cluster" "primary_transactional_aurora" {
  count = var.database_engine == "aurora-postgresql" ? 1 : 0

  cluster_identifier     = "${var.project_name}-aurora-postgres"
  database_name          = var.postgres_database_name
  deletion_protection    = var.enable_deletion_protection
  engine                 = "aurora-postgresql"
  engine_version         = var.aurora_postgres_engine_version
  master_password        = var.postgres_password
  master_username        = var.postgres_username
  skip_final_snapshot    = false
  vpc_security_group_ids = var.postgres_security_group_ids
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
    provider         = "sns-sqs"
    queue_name       = aws_sqs_queue.platform_events.name
    region           = var.aws_region
    subscription_arn = aws_sns_topic_subscription.platform_events_queue.arn
    topic_name       = aws_sns_topic.platform_events.name
    trace            = "REQ-414:sns-sqs-event-bus"
    validation_trace = "REQ-414:target-validation"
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
      "aws_s3_bucket.learning_artifacts"
    ]
    trace = "REQ-382:terraform-provisioning"
  }
}
