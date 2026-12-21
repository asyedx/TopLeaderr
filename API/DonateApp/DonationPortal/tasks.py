# from celery.task import periodic_task
from django.utils import timezone
from DonationPortal.models import Chat
from DonateApp.celery import app

# app.config_from_object(__name__)

@app.task(bind=True)
def ping(self):
    print("Pinged app")


@app.task(bind=True)
def delete_expired_chats(self):
    expiration_time = timezone.now() - timezone.timedelta(hours=24)
    expired_chats = Chat.objects.filter(timestamp__lte=expiration_time)
    expired_chats.delete()
