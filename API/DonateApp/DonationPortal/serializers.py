from rest_framework import serializers

from Accounts.models import UserProfile
from DonationPortal.models import Chat, LiveChat, Wishlist


class ChatSerializer(serializers.ModelSerializer):
    author_username = serializers.CharField(source='author.username', read_only=True)
    author_avatar = serializers.SerializerMethodField()

    def get_author_avatar(self, obj):
        if obj.author and obj.author.avatar:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.author.avatar.url)
            return obj.author.avatar.url
        return None

    class Meta:
        model = Chat
        fields = [
            'id',
            'author',
            'author_username',
            'author_avatar',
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
