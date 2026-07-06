from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0021_auditevent_trace"),
    ]

    operations = [
        migrations.CreateModel(
            name="DatabaseSchemaFoundation",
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
                ("schema_name", models.CharField(default="night_owl_core", max_length=80)),
                ("app_label", models.CharField(max_length=80)),
                ("model_name", models.CharField(max_length=120)),
                ("table_name", models.CharField(max_length=120, unique=True)),
                ("data_domain", models.CharField(max_length=80)),
                ("classification", models.CharField(max_length=80)),
                ("retention_policy", models.CharField(max_length=120)),
                ("source_of_record", models.BooleanField(default=True)),
                ("owner", models.CharField(max_length=120)),
                ("active", models.BooleanField(default=True)),
                (
                    "trace",
                    models.CharField(
                        default="REQ-611:database-schema-foundation",
                        max_length=80,
                    ),
                ),
            ],
            options={
                "ordering": ["schema_name", "table_name"],
                "indexes": [
                    models.Index(
                        fields=["data_domain"],
                        name="schema_foundation_domain_idx",
                    ),
                    models.Index(
                        fields=["classification"],
                        name="schema_foundation_class_idx",
                    ),
                ],
                "constraints": [
                    models.UniqueConstraint(
                        fields=["schema_name", "app_label", "model_name"],
                        name="unique_schema_foundation_model",
                    )
                ],
            },
        ),
    ]
