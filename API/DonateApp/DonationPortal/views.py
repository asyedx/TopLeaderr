from django.shortcuts import render
from rest_framework import permissions
from rest_framework.generics import RetrieveAPIView, get_object_or_404, ListAPIView, UpdateAPIView, CreateAPIView
from DonationPortal.models import LiveChat, Chat, Wishlist
from DonationPortal.serializers import LiveChatSerializer, ChatSerializer, WishlistSerializer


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
