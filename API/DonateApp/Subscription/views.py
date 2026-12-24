import stripe
from rest_framework import permissions, authentication, status
from rest_framework.generics import CreateAPIView, get_object_or_404, RetrieveAPIView, ListAPIView, DestroyAPIView
from rest_framework.response import Response
from rest_framework.views import APIView
from Accounts.models import UserProfile
from DonateApp.settings import STRIPE_SECRET_KEY
from Subscription.models import Subscription
from Subscription.serializers import SubscriptionSerializer

stripe.api_key = STRIPE_SECRET_KEY


class CreateSubscriptionView(CreateAPIView):
    authentication_classes = [authentication.SessionAuthentication]
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = SubscriptionSerializer


class GetSubscriptionView(RetrieveAPIView):
    serializer_class = SubscriptionSerializer

    def get_object(self):
        return get_object_or_404(Subscription, id=self.kwargs.get('subscription_id', ''))


class DeleteSubscriptionView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def _cancel(self, request, subscription_id):
        sub = get_object_or_404(
            Subscription,
            id=subscription_id,
            from_account=request.user,
        )
        if sub.stripe_subscription_id and STRIPE_SECRET_KEY:
            try:
                stripe.Subscription.cancel(sub.stripe_subscription_id)
            except Exception as e:
                print(f"Stripe subscription cancel warning: {e}")
        sub.delete()
        return Response(
            {"message": "Subscription cancelled successfully."},
            status=status.HTTP_200_OK,
        )

    def delete(self, request, subscription_id):
        return self._cancel(request, subscription_id)

    def post(self, request, subscription_id):
        return self._cancel(request, subscription_id)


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

