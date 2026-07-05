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

resource "aws_db_instance" "primary_transactional" {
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

resource "aws_cloudwatch_log_group" "service_logs" {
  for_each = local.service_names

  name              = "/aws/ecs/${var.project_name}/${each.key}"
  retention_in_days = var.log_retention_days
}

output "aws_compatible_infrastructure_trace" {
  value = {
    artifact_bucket = aws_s3_bucket.learning_artifacts.id
    compute_cluster = aws_ecs_cluster.platform.name
    container_repos = { for name, repo in aws_ecr_repository.service_images : name => repo.name }
    log_groups      = { for name, logs in aws_cloudwatch_log_group.service_logs : name => logs.name }
    postgres_engine = aws_db_instance.primary_transactional.engine
    trace           = "REQ-379:aws-compatible-infrastructure"
  }
}

output "infrastructure_as_code_trace" {
  value = {
    managed_by = "terraform"
    resources = [
      "aws_cloudwatch_log_group.service_logs",
      "aws_db_instance.primary_transactional",
      "aws_ecr_repository.service_images",
      "aws_ecs_cluster.platform",
      "aws_s3_bucket.learning_artifacts"
    ]
    trace = "REQ-382:terraform-provisioning"
  }
}
