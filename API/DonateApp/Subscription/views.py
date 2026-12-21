from rest_framework import permissions, authentication
from rest_framework.generics import CreateAPIView, get_object_or_404, RetrieveAPIView, ListAPIView, DestroyAPIView
from Accounts.models import UserProfile
from Subscription.models import Subscription
from Subscription.serializers import SubscriptionSerializer


class CreateSubscriptionView(CreateAPIView):
    authentication_classes = [authentication.SessionAuthentication]
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = SubscriptionSerializer


class GetSubscriptionView(RetrieveAPIView):
    serializer_class = SubscriptionSerializer

    def get_object(self):
        return get_object_or_404(Subscription, id=self.kwargs.get('subscription_id', ''))


class DeleteSubscriptionView(DestroyAPIView):
    authentication_classes = [authentication.SessionAuthentication]
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = SubscriptionSerializer


class DeleteSubscriptionLookupView(DestroyAPIView):
    authentication_classes = [authentication.SessionAuthentication]
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = SubscriptionSerializer

    def get_object(self):
        get_object_or_404(Subscription, from_account=self.request.data['from_account'], to_account=self.request.data['to_account'])


class GetMySubscriptionsView(ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = SubscriptionSerializer

    def get_queryset(self):
        return Subscription.objects.filter(from_account=self.request.user.id)


class GetUserSubscriptionsView(ListAPIView):
    serializer_class = SubscriptionSerializer

    def get_queryset(self):
        return Subscription.objects.filter(from_account=self.kwargs.get('user', ''))

