from django.contrib import admin
from Donation.models import Donation


class DonationAdmin(admin.ModelAdmin):
    list_display = ('id', 'from_account', 'to_account', 'amount', 'from_subscription', 'timestamp')
    list_filter = ('from_subscription',)
    search_fields = ('from_account__username', 'to_account__username', 'stripe_session_id')
    readonly_fields = ('timestamp_display',)

    def timestamp_display(self, obj):
        return obj.timestamp if obj.timestamp else None

    timestamp_display.short_description = 'Timestamp'  # Optional, provide a custom label for the field


admin.site.register(Donation, DonationAdmin)
