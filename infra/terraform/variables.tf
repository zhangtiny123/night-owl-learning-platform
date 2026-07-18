variable "aws_region" {
  type    = string
  default = "us-east-1"
}

variable "project_name" {
  type    = string
  default = "night-owl-learning-platform"
}

variable "eks_cluster_version" {
  type        = string
  default     = "1.31"
  description = "Kubernetes version for the Amazon EKS control plane."
}

variable "eks_node_desired_size" {
  type    = number
  default = 2
}

variable "eks_node_instance_types" {
  type    = list(string)
  default = ["t3.medium"]
}

variable "eks_node_max_size" {
  type    = number
  default = 4
}

variable "eks_node_min_size" {
  type    = number
  default = 2
}

variable "eks_subnet_ids" {
  type        = list(string)
  description = "Private subnet IDs where the EKS control plane and managed worker nodes run."
}

variable "artifact_bucket_name" {
  type        = string
  description = "Globally unique S3 bucket name for encrypted learning artifact storage."
}

variable "artifact_retention_days" {
  type        = number
  default     = 2555
  description = "Days to retain current encrypted learning artifact versions."

  validation {
    condition     = var.artifact_retention_days >= 365
    error_message = "artifact_retention_days must be at least 365."
  }
}

variable "artifact_noncurrent_retention_days" {
  type        = number
  default     = 90
  description = "Days to retain noncurrent encrypted artifact versions after replacement."

  validation {
    condition     = var.artifact_noncurrent_retention_days >= 30
    error_message = "artifact_noncurrent_retention_days must be at least 30."
  }
}

variable "artifact_object_storage_endpoint_url" {
  type        = string
  default     = "https://s3.amazonaws.com"
  description = "S3-compatible object storage endpoint URL used by the API artifact workflow."
}

variable "artifact_object_storage_region" {
  type    = string
  default = "us-east-1"
}

variable "artifact_object_storage_addressing_style" {
  type        = string
  default     = "virtual"
  description = "S3-compatible addressing style used by clients. Supported values are virtual and path."

  validation {
    condition     = contains(["virtual", "path"], var.artifact_object_storage_addressing_style)
    error_message = "artifact_object_storage_addressing_style must be either virtual or path."
  }
}

variable "event_bus_topic_name" {
  type        = string
  default     = "night-owl-platform-events"
  description = "SNS-compatible topic name for platform domain event publication."
}

variable "event_bus_queue_name" {
  type        = string
  default     = "night-owl-platform-events-consumer"
  description = "SQS-compatible durable queue name subscribed to platform domain events."
}

variable "event_bus_dead_letter_queue_name" {
  type        = string
  default     = "night-owl-platform-events-dlq"
  description = "SQS-compatible dead-letter queue name for integration events after retry exhaustion."
}

variable "event_bus_max_receive_count" {
  type        = number
  default     = 5
  description = "Maximum receive attempts before an integration event is moved to the dead-letter queue."
}

variable "event_bus_message_retention_seconds" {
  type    = number
  default = 345600
}

variable "event_bus_visibility_timeout_seconds" {
  type        = number
  default     = 60
  description = "Visibility timeout used by integration event consumers between retry attempts."
}

variable "enable_deletion_protection" {
  type    = bool
  default = true
}

variable "log_retention_days" {
  type    = number
  default = 90
}

variable "public_alb_arn" {
  type        = string
  default     = null
  description = "Public AWS ALB ARN to associate with the REQ-425 WAF web ACL after the ingress controller provisions it."
}

variable "waf_rate_limit_requests_per_5_minutes" {
  type        = number
  default     = 2000
  description = "Maximum requests from a single IP over five minutes before AWS WAF blocks the client."

  validation {
    condition     = var.waf_rate_limit_requests_per_5_minutes >= 100 && var.waf_rate_limit_requests_per_5_minutes <= 2000000000
    error_message = "waf_rate_limit_requests_per_5_minutes must be between 100 and 2000000000."
  }
}

variable "postgres_database_name" {
  type    = string
  default = "night_owl"
}

variable "database_backup_retention_days" {
  type        = number
  default     = 35
  description = "Automated database backup retention window."

  validation {
    condition     = var.database_backup_retention_days >= 7 && var.database_backup_retention_days <= 35
    error_message = "database_backup_retention_days must be between 7 and 35."
  }
}

variable "database_engine" {
  type        = string
  default     = "postgres"
  description = "Primary transactional database engine. Supported values are postgres and aurora-postgresql."

  validation {
    condition     = contains(["postgres", "aurora-postgresql"], var.database_engine)
    error_message = "database_engine must be either postgres or aurora-postgresql."
  }
}

variable "aurora_cluster_instance_count" {
  type    = number
  default = 2
}

variable "aurora_postgres_engine_version" {
  type    = string
  default = "16.6"
}

variable "aurora_postgres_instance_class" {
  type    = string
  default = "db.r7g.large"
}

variable "postgres_engine_version" {
  type    = string
  default = "16"
}

variable "postgres_instance_class" {
  type    = string
  default = "db.t4g.micro"
}

variable "postgres_password" {
  type      = string
  sensitive = true
}

variable "postgres_security_group_ids" {
  type        = list(string)
  description = "Security groups that allow API-to-RDS connectivity in the target AWS-compatible network."
}

variable "postgres_username" {
  type    = string
  default = "night_owl"
}

variable "redis_engine_version" {
  type    = string
  default = "7.1"
}

variable "redis_node_type" {
  type    = string
  default = "cache.t4g.micro"
}

variable "redis_num_cache_clusters" {
  type    = number
  default = 2
}

variable "redis_security_group_ids" {
  type        = list(string)
  description = "Security groups that allow API-to-ElastiCache Redis connectivity in the target AWS-compatible network."
}

variable "redis_subnet_ids" {
  type        = list(string)
  description = "Private subnet IDs for the ElastiCache Redis subnet group."
}

variable "secrets_manager_recovery_window_days" {
  type        = number
  default     = 30
  description = "Recovery window for AWS Secrets Manager records that back runtime Kubernetes secrets."

  validation {
    condition     = var.secrets_manager_recovery_window_days >= 7 && var.secrets_manager_recovery_window_days <= 30
    error_message = "secrets_manager_recovery_window_days must be between 7 and 30."
  }
}
