from django.shortcuts import render
from rest_framework import permissions, status
from rest_framework.generics import RetrieveAPIView, get_object_or_404, ListAPIView, UpdateAPIView, CreateAPIView
from rest_framework.response import Response
from rest_framework.views import APIView
from Accounts.models import UserProfile
from DonationPortal.models import LiveChat, Chat, Wishlist
from DonationPortal.serializers import LiveChatSerializer, ChatSerializer, WishlistSerializer
from Subscription.models import Subscription


class GetLiveChatView(RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = LiveChatSerializer

    def get_object(self):
        return get_object_or_404(LiveChat, pk=self.kwargs.get('portal_id', ''))


class UpdateLiveChatView(UpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = LiveChatSerializer

    def get_object(self):
        return get_object_or_404(LiveChat, pk=self.kwargs.get('portal_id', ''))


class GetChatView(RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ChatSerializer

    def get_object(self):
        return get_object_or_404(Chat, pk=self.kwargs.get('chat_id', ''))


class GetMyChatsView(ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ChatSerializer

    def get_queryset(self):
        return Chat.objects.filter(author=self.request.user.id)


class GetUserChatsView(ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ChatSerializer

    def get_queryset(self):
        return Chat.objects.filter(author=self.kwargs.get('user', ''))


class GetWishlistView(RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = WishlistSerializer

    def get_object(self):
        return get_object_or_404(Wishlist, donation_portal=self.kwargs.get('portal_id', ''))


class JoinWishlistView(UpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = WishlistSerializer

    def get_object(self):
        return get_object_or_404(Wishlist, donation_portal=self.kwargs.get('portal_id', ''))

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.users.add(request.user)
        instance.save()
        return super().update(request, *args, **kwargs)


class LeaveWishlistView(UpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = WishlistSerializer

    def get_object(self):
        return get_object_or_404(Wishlist, donation_portal=self.kwargs.get('portal_id', ''))

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.users.remove(self.request.user)
        instance.save()
        return super().update(request, *args, **kwargs)


class CreatorLiveChatMessagesView(APIView):
    permission_classes = [permissions.AllowAny]

    def _get_livechat(self, creator_id):
        creator = get_object_or_404(UserProfile, pk=creator_id)
        if not creator.donation_portal or not creator.donation_portal.livechat:
            creator.save()
        return creator, creator.donation_portal.livechat

    def get(self, request, creator_id):
        creator, livechat = self._get_livechat(creator_id)
        messages = list(
            Chat.objects.select_related('author')
            .filter(livechat=livechat)
            .order_by('-id')[:50]
        )
        messages.reverse()
        author_ids = {m.author_id for m in messages if m.author_id}
        chat_colors = dict(
            Subscription.objects.filter(
                to_account=creator,
                from_account_id__in=author_ids,
            )
            .exclude(chat_color='')
            .values_list('from_account_id', 'chat_color')
        )
        serializer = ChatSerializer(
            messages,
            many=True,
            context={'request': request, 'creator': creator, 'chat_colors': chat_colors},
        )
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request, creator_id):
        if not request.user or not request.user.is_authenticated:
            return Response(
                {"error": "Please sign in and subscribe to comment in Livechat."},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        creator, livechat = self._get_livechat(creator_id)
        is_authorized = (
            request.user.id == creator.id
            or Subscription.objects.filter(
                from_account=request.user, to_account=creator
            ).exists()
        )
        if not is_authorized:
            return Response(
                {"error": "Subscribe to this creator to comment in Livechat."},
                status=status.HTTP_403_FORBIDDEN,
            )
        content = (request.data.get('content') or '').strip()
        if not content:
            return Response(
                {"error": "Message cannot be empty."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if len(content) > 100:
            return Response(
                {"error": "Message must be 100 characters or fewer."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        chat = Chat.objects.create(
            author=request.user,
            livechat=livechat,
            content=content,
        )
        chat_colors = dict(
            Subscription.objects.filter(
                to_account=creator,
                from_account=request.user,
            )
            .exclude(chat_color='')
            .values_list('from_account_id', 'chat_color')
        )
        serializer = ChatSerializer(
            chat,
            context={'request': request, 'creator': creator, 'chat_colors': chat_colors},
        )
        return Response(serializer.data, status=status.HTTP_201_CREATED)
