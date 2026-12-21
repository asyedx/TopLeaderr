# Generated manually for adding youtube_display field

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('Accounts', '0014_remove_userprofile_youtube_channel_and_more'),
    ]

    operations = [
        migrations.AddField(
            model_name='extendedsocialaccount',
            name='youtube_display',
            field=models.BooleanField(default=False),
        ),
    ]
