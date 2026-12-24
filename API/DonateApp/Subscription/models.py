from django.db import models
from django.db.models import RESTRICT, CASCADE, SET_NULL
from Accounts.models import UserProfile


class Subscription(models.Model):
    SubscriptionTier = (
        ('gold', 'Gold'),
        ('silver', 'Silver'),
        ('bronze', 'Bronze'),
    )

    from_account = models.ForeignKey(to=UserProfile, blank=False, null=True, on_delete=SET_NULL, related_name='subscriptions')
    to_account = models.ForeignKey(to=UserProfile, blank=False, null=True, on_delete=SET_NULL, related_name='subscribers')
    tier = models.CharField(max_length=10, choices=SubscriptionTier)
    stripe_subscription_id = models.CharField(max_length=255, null=True, blank=True)
    chat_color = models.CharField(max_length=7, blank=True, default='')
    timestamp = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.from_account} has a {self.tier} subscription to {self.to_account}"

    class Meta:
        unique_together = (('from_account', 'to_account'),)
