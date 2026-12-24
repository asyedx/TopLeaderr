from rest_framework import serializers

from Accounts.models import UserProfile
from DonationPortal.models import Chat, LiveChat, Wishlist
from Subscription.models import Subscription


class ChatSerializer(serializers.ModelSerializer):
    author_username = serializers.CharField(source='author.username', read_only=True)
    author_avatar = serializers.SerializerMethodField()
    author_verified = serializers.SerializerMethodField()
    author_chat_color = serializers.SerializerMethodField()

    def get_author_avatar(self, obj):
        if obj.author and obj.author.avatar:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.author.avatar.url)
            return obj.author.avatar.url
        return None

    def get_author_verified(self, obj):
        return bool(obj.author and obj.author.verified)

    def get_author_chat_color(self, obj):
        if not obj.author_id:
            return None
        chat_colors = self.context.get('chat_colors')
        if chat_colors is not None:
            return chat_colors.get(obj.author_id) or None
        creator = self.context.get('creator')
        if creator is not None:
            color = (
                Subscription.objects.filter(
                    from_account_id=obj.author_id, to_account=creator
                )
                .values_list('chat_color', flat=True)
                .first()
            )
            return color or None
        return None

    class Meta:
        model = Chat
        fields = [
            'id',
            'author',
            'author_username',
            'author_avatar',
            'author_verified',
            'author_chat_color',
            'livechat',
            'content',
            'likes',
            'dislikes',
            'persist',
            'timestamp',
        ]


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
