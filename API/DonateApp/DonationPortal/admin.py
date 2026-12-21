from django.contrib import admin
from DonationPortal.models import Chat, LiveChat, Wishlist, DonationPortal


class LiveChatAdmin(admin.ModelAdmin):
    readonly_fields = ('chats_display',)

    def chats_display(self, obj):
        return obj.chats if obj.chats else None

    chats_display.short_description = 'Chats'  # Optional, provide a custom label for the field


admin.site.register(Chat)
admin.site.register(LiveChat, LiveChatAdmin)
admin.site.register(Wishlist)
admin.site.register(DonationPortal)
