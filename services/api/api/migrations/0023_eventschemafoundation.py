from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0022_databaseschemafoundation"),
    ]

    operations = [
        migrations.CreateModel(
            name="EventSchemaFoundation",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("schema_id", models.URLField(max_length=240, unique=True)),
                ("schema_name", models.CharField(max_length=120)),
                ("schema_version", models.CharField(default="1.0.0", max_length=20)),
                ("version_pattern", models.CharField(default="major.minor.patch", max_length=40)),
                ("definition_root", models.CharField(max_length=240)),
                ("event_type_catalog", models.JSONField(default=list)),
                ("event_domain_catalog", models.JSONField(default=list)),
                ("required_fields", models.JSONField(default=list)),
                ("protected_field_policy", models.CharField(max_length=120)),
                ("compatibility_policy", models.CharField(max_length=240)),
                ("owner", models.CharField(max_length=120)),
                ("active", models.BooleanField(default=True)),
                (
                    "trace",
                    models.CharField(
                        default="REQ-612:event-schema-foundation",
                        max_length=80,
                    ),
                ),
            ],
            options={
                "ordering": ["schema_name", "schema_version"],
                "indexes": [
                    models.Index(fields=["schema_name"], name="event_schema_name_idx"),
                    models.Index(fields=["schema_version"], name="event_schema_version_idx"),
                ],
                "constraints": [
                    models.UniqueConstraint(
                        fields=["schema_name", "schema_version"],
                        name="unique_event_schema_foundation_version",
                    )
                ],
            },
        ),
    ]
