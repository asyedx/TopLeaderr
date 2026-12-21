from django.db import models
from django.db.models import RESTRICT, CASCADE, SET_NULL
from Accounts.models import UserProfile


class Donation(models.Model):
    from_account = models.ForeignKey(to=UserProfile, blank=False, null=True, on_delete=SET_NULL, related_name='donations_given')
    to_account = models.ForeignKey(to=UserProfile, blank=False, null=True, on_delete=SET_NULL, related_name='donations_received')
    amount = models.FloatField()
    from_subscription = models.BooleanField(default=False)
    stripe_session_id = models.CharField(max_length=255, null=True, blank=True, unique=True)
    timestamp = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.from_account} donated {self.amount} to {self.to_account}"
