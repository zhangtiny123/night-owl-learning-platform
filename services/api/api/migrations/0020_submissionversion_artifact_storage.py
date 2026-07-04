from django.db import migrations

import api.fields


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0019_encrypt_sensitive_data_at_rest"),
    ]

    operations = [
        migrations.AddField(
            model_name="submissionversion",
            name="artifact_storage",
            field=api.fields.EncryptedJSONField(blank=True, default=list),
        ),
    ]
