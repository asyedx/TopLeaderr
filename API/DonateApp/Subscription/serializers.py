from rest_framework import serializers
from Subscription.models import Subscription


class SubscriptionSerializer(serializers.ModelSerializer):
    from_username = serializers.CharField(source='from_account.username', read_only=True)
    to_username = serializers.CharField(source='to_account.username', read_only=True)

    class Meta:
        model = Subscription
        fields = ['id', 'from_account', 'from_username', 'to_account', 'to_username', 'tier', 'chat_color']
