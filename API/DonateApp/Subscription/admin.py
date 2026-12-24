from django.contrib import admin
from Subscription.models import Subscription


@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):
    list_display = ('id', 'from_account', 'to_account', 'tier', 'chat_color')
    list_filter = ('tier',)
    search_fields = ('from_account__username', 'to_account__username')
