from django.contrib import admin
from Accounts.models import UserProfile, Wallet, Tag, Moderator, ExtendedSocialAccount


class WalletAdmin(admin.ModelAdmin):
    list_display = ('owner', 'account_id', 'coins', 'coins_received')
    readonly_fields = ('owner_display',)

    def owner_display(self, obj):
        return obj.owner if obj.owner else None

    owner_display.short_description = 'Owner'  # Optional, provide a custom label for the field

class UserProfileAdmin(admin.ModelAdmin):
    readonly_fields = ['verified']

admin.site.register(UserProfile, UserProfileAdmin)
admin.site.register(Wallet, WalletAdmin)
admin.site.register(Tag)
admin.site.register(Moderator)

@admin.register(ExtendedSocialAccount)
class ExtendedSocialAccountAdmin(admin.ModelAdmin):
    list_display = ('social_account', 'display')  # Fields to display in the admin list view
    list_filter = ('display',)  # Add a filter for the `display` field
    search_fields = ('social_account__user__username', 'social_account__provider')  # Enable search by user or provider