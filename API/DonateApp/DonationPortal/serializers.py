from rest_framework import serializers

from Accounts.models import UserProfile
from DonationPortal.models import Chat, LiveChat, Wishlist


class ChatSerializer(serializers.ModelSerializer):
    class Meta:
        model = Chat
        fields = ['author', 'livechat', 'content', 'likes', 'dislikes',  'persist']


class LiveChatSerializer(serializers.ModelSerializer):
    chats = ChatSerializer(many=True, required=False)

    class Meta:
        model = LiveChat
        fields = ['visible', 'chats']


class WishlistSerializer(serializers.ModelSerializer):
    users = serializers.PrimaryKeyRelatedField(many=True, queryset=UserProfile.objects.all(), required=False)

    class Meta:
        model = Wishlist
        fields = ['users']
