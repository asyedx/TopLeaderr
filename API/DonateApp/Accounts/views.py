import json
import math
from django.contrib.auth.models import User
from django.contrib.sites.shortcuts import get_current_site
from django.http import HttpResponse
from django.contrib.auth import authenticate, login, logout, update_session_auth_hash
from django.middleware.csrf import get_token
from django.utils.http import urlsafe_base64_decode
from rest_framework import authentication, permissions, status
from rest_framework.generics import RetrieveAPIView, CreateAPIView, UpdateAPIView, get_object_or_404, ListAPIView, \
    DestroyAPIView
from rest_framework.response import Response
from rest_framework.views import APIView
from django.http import HttpResponseNotFound, JsonResponse
from django.shortcuts import redirect
from rest_framework_simplejwt.views import TokenRefreshView
from django.utils.encoding import force_str
from Accounts.models import UserProfile, Wallet, Tag
from Accounts.serializers import SocialAccountSerializerExtended, UpdateSerializer, UserSerializer, WalletSerializer, TagSerializer, ModeratorSerializer
from Accounts.tokens import create_jwt_pair_for_user, make_token
from DonateApp.settings import *
import stripe
from stripe import error
from django.http import QueryDict
from dj_rest_auth.registration.views import VerifyEmailView
from Subscription.models import Subscription
from allauth.account.models import EmailAddress
from allauth.account.models import EmailConfirmation, EmailConfirmationHMAC
from django.http import HttpResponseRedirect
from dj_rest_auth.views import PasswordResetConfirmView
from DonateApp.settings import SESSION_COOKIE_AGE
from dj_rest_auth.views import LoginView
from allauth.socialaccount.providers.google.views import GoogleOAuth2Adapter
from allauth.socialaccount.providers.oauth2.client import OAuth2Client
from dj_rest_auth.registration.views import SocialLoginView, SocialConnectView, SocialAccountListView, SocialAccountDisconnectView
from allauth.socialaccount.models import SocialAccount
from rest_framework.permissions import IsAuthenticated
from .models import ExtendedSocialAccount
from django.core.cache import cache
stripe.api_key = STRIPE_SECRET_KEY

# TEST VIEWS
def hello(request):
    return HttpResponse("hello world!")

# ACCOUNT VIEWS
class GetAccountView(RetrieveAPIView):
    serializer_class = UserSerializer

    def get_object(self):
        return get_object_or_404(UserProfile, id=self.kwargs['id'])


class ConfirmEmailView(VerifyEmailView):
    permission_classes = []

    def get(self, *args, **kwargs):
        self.request.data['key'] = kwargs['key']
        print(self.request.data)
        try:
            response = self.post(self.request, *args, **kwargs)
            if response.status_code == 200:
                return HttpResponseRedirect(f"{BASE_SITE_URL}/myprofile")
        except Exception:
            return HttpResponseRedirect(f"{BASE_SITE_URL}/verification-failure")


class GetAccountUsernameView(RetrieveAPIView):
    serializer_class = UserSerializer

    def get_object(self):
        return get_object_or_404(UserProfile, username=self.kwargs['user'])


class SearchUsersView(APIView):
    permission_classes = []

    def get(self, request):
        query = request.query_params.get('q', '').strip()
        if not query:
            return Response([])
        users = UserProfile.objects.filter(username__icontains=query).order_by('-creator', 'username')[:8]
        results = [
            {
                'id': u.id,
                'username': u.username,
                'avatar': request.build_absolute_uri(u.avatar.url) if u.avatar else None,
                'creator': u.creator,
                'verified': u.verified,
            }
            for u in users
        ]
        return Response(results)


class DeleteAccountView(APIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, *args, **kwargs):
        user = UserProfile.objects.filter(pk=self.kwargs['pk'])
        user.delete()
        return Response({"result": "user delete"})

    def get_queryset(self):
        return UserProfile.objects.all()

# WALLET VIEWS
class GetWalletView(RetrieveAPIView):
    serializer_class = WalletSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return get_object_or_404(Wallet, pk=self.request.user.wallet.pk)


class UpdateWalletView(UpdateAPIView):
    serializer_class = WalletSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return get_object_or_404(Wallet, pk=self.request.user.wallet.pk)

    def update(self, request, *args, **kwargs):
        if request.data.get('amount', '') != '':
            wallet = get_object_or_404(Wallet, pk=self.request.user.wallet.pk)
            wallet.coins = int(request.data.get('amount', ''))
            wallet.save()
        return super().update(request, *args, **kwargs)

# ACCOUNT VIEWS
class CreateStripeAccountView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, *args, **kwargs):
        try:
            account_id = request.user.wallet.account_id
            if not account_id:
                statement_desc = f"TL {request.user.username}"[:22]
                account_params = {
                    "type": "express",
                    "country": "CA",
                    "email": request.user.email,
                    "business_type": "individual",
                    "capabilities": {
                        "card_payments": {"requested": True},
                        "transfers": {"requested": True},
                    },
                    "business_profile": {
                        "product_description": f"{request.user.username}'s TopLeaderr creator account",
                    },
                    "metadata": {"user_id": str(request.user.id), "username": request.user.username},
                    "settings": {"payments": {"statement_descriptor": statement_desc}},
                }
                individual = {"email": request.user.email}
                if request.user.first_name:
                    individual["first_name"] = request.user.first_name
                if request.user.last_name:
                    individual["last_name"] = request.user.last_name
                account_params["individual"] = individual

                account = stripe.Account.create(**account_params)
                account_id = account.id
                request.user.wallet.account_id = account_id
                request.user.wallet.save()

            account_link = stripe.AccountLink.create(
                account=account_id,
                refresh_url=f"{BASE_SITE_URL}/myprofile?stripe=refresh",
                return_url=f"{BASE_SITE_URL}/myprofile?stripe=return",
                type="account_onboarding",
            )
            return Response({"url": account_link.url, "account_id": account_id}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)


# STRIPE VIEWS
class GetMyStripeAccountView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, *args, **kwargs):
        account_id = getattr(request.user.wallet, "account_id", None)
        if not account_id:
            return Response(
                {
                    "connected": False,
                    "account_id": None,
                    "charges_enabled": False,
                    "payouts_enabled": False,
                    "details_submitted": False,
                },
                status=status.HTTP_200_OK,
            )
        try:
            account = stripe.Account.retrieve(str(account_id))
            return Response(
                {
                    "connected": True,
                    "account_id": account.id,
                    "charges_enabled": bool(getattr(account, "charges_enabled", False)),
                    "payouts_enabled": bool(getattr(account, "payouts_enabled", False)),
                    "details_submitted": bool(getattr(account, "details_submitted", False)),
                },
                status=status.HTTP_200_OK,
            )
        except Exception as e:
            return Response({"connected": False, "error": str(e)}, status=status.HTTP_400_BAD_REQUEST)


class RefreshStripeAccountLinkView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, *args, **kwargs):
        account_id = getattr(request.user.wallet, "account_id", None)
        if not account_id:
            return Response(
                {"error": "Account is not connected to Stripe yet."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            account_link = stripe.AccountLink.create(
                account=str(account_id),
                refresh_url=f"{BASE_SITE_URL}/myprofile?stripe=refresh",
                return_url=f"{BASE_SITE_URL}/myprofile?stripe=return",
                type="account_onboarding",
            )
            return Response({"url": account_link.url}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)


class CreateDestinationCharge(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, *args, **kwargs):
        payment_type = (request.data.get("payment_type") or "donation").lower()
        to_account = request.data.get("to_account")
        gift_recipient_id = request.data.get("gift_recipient")
        raw_amount = request.data.get("amount")
        tier = (request.data.get("tier") or "").lower()
        success_url = request.data.get("success_url") or f"{BASE_SITE_URL}/mydonations?checkout=success"
        cancel_url = request.data.get("cancel_url") or f"{BASE_SITE_URL}/"

        if not to_account:
            return Response({"error": "Recipient creator (to_account) is required."}, status=status.HTTP_400_BAD_REQUEST)

        dest_acc = get_object_or_404(UserProfile, pk=to_account)
        if dest_acc.id == request.user.id:
            return Response(
                {"error": "You cannot donate or subscribe to yourself."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        dest_stripe_id = getattr(dest_acc.wallet, "account_id", None)
        if not dest_stripe_id:
            return Response(
                {"error": f"{dest_acc.username} has not set up Stripe payouts yet."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            unit_amount = int(round(float(raw_amount) * 100))
        except (TypeError, ValueError):
            return Response({"error": "A valid donation amount is required."}, status=status.HTTP_400_BAD_REQUEST)

        if unit_amount < 100:
            return Response({"error": "Minimum amount is $1.00."}, status=status.HTTP_400_BAD_REQUEST)

        platform_fee_amount = math.floor(PLATFORM_FEE * unit_amount)
        is_subscription = payment_type == "subscription"
        is_gift_subscription = payment_type == "gift_subscription"

        gift_recipient = None
        if is_gift_subscription:
            if not gift_recipient_id:
                return Response(
                    {"error": "Please select a user to gift the subscription to."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            gift_recipient = get_object_or_404(UserProfile, pk=gift_recipient_id)
            if gift_recipient.id == dest_acc.id:
                return Response(
                    {"error": "You cannot gift a subscription to the creator themselves."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if Subscription.objects.filter(from_account=gift_recipient, to_account=dest_acc).exists():
                return Response(
                    {"error": f"{gift_recipient.username} is already subscribed to {dest_acc.username}."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        metadata = {
            "from_account": str(request.user.id),
            "to_account": str(dest_acc.id),
            "amount": f"{unit_amount / 100:.2f}",
            "payment_type": "gift_subscription" if is_gift_subscription else ("subscription" if is_subscription else "donation"),
            "tier": tier,
        }
        if gift_recipient:
            metadata["gift_recipient"] = str(gift_recipient.id)

        try:
            if not is_subscription:
                product_name = (
                    f"Gift {tier.title() or 'Creator'} Subscription to {dest_acc.username} for {gift_recipient.username}"
                    if is_gift_subscription and gift_recipient
                    else f"Donation to {dest_acc.username}"
                )
                checkout_session = stripe.checkout.Session.create(
                    mode="payment",
                    line_items=[
                        {
                            "price_data": {
                                "currency": "usd",
                                "unit_amount": unit_amount,
                                "product_data": {
                                    "name": product_name,
                                },
                            },
                            "quantity": 1,
                        }
                    ],
                    payment_intent_data={
                        "application_fee_amount": platform_fee_amount,
                        "transfer_data": {"destination": dest_stripe_id},
                        "metadata": metadata,
                    },
                    success_url=success_url,
                    cancel_url=cancel_url,
                    metadata=metadata,
                )
            else:
                if Subscription.objects.filter(from_account=request.user, to_account=dest_acc).exists():
                    return Response(
                        {"error": f"You are already subscribed to {dest_acc.username}."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                checkout_session = stripe.checkout.Session.create(
                    mode="subscription",
                    line_items=[
                        {
                            "price_data": {
                                "currency": "usd",
                                "unit_amount": unit_amount,
                                "recurring": {"interval": "month"},
                                "product_data": {
                                    "name": f"{tier.title() or 'Creator'} Subscription to {dest_acc.username}",
                                },
                            },
                            "quantity": 1,
                        }
                    ],
                    subscription_data={
                        "application_fee_percent": round(PLATFORM_FEE * 100, 2),
                        "transfer_data": {"destination": dest_stripe_id},
                        "metadata": metadata,
                    },
                    success_url=success_url,
                    cancel_url=cancel_url,
                    metadata=metadata,
                )

            return Response({"id": checkout_session.id, "url": checkout_session.url}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)


class DeleteStripeAccountView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, *args, **kwargs):
        account_id = request.data.get('account_id', '')
        response = stripe.Account.delete(account_id)
        if response.deleted:
            request.user.wallet.account_id = None
            request.user.wallet.save()
            return HttpResponse("Account successfully deleted")
        return HttpResponse("Account deletion failed", status=400)


# TAG VIEWS
class GetTagsView(ListAPIView):
    serializer_class = TagSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return self.request.user.tags.all()


class UpdateTagsView(UpdateAPIView):
    serializer_class = TagSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user

    def update(self, request, *args, **kwargs):
        tag_names = request.data.get('tags', [])
        new_tags = []
        for tag_name in tag_names:
            try:
                tag = Tag.objects.get(name=tag_name)
            except Tag.DoesNotExist:
                tag = Tag.objects.create(name=tag_name)
            new_tags.append(tag)
        request.user.tags.set(new_tags)
        request.user.save()
        serializer = self.get_serializer(request.user.tags.all(), many=True)
        return Response(serializer.data)


# MODERATOR VIEWS
class GrantModerator(CreateAPIView):
    serializer_class = ModeratorSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return get_object_or_404(UserProfile, self.kwargs.get('user', ''))


class RevokeModerator(DestroyAPIView):
    serializer_class = ModeratorSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return get_object_or_404(UserProfile, self.kwargs.get('user', ''))

# SOCIAL ACCOUNT VIEWS
class GoogleLogin(SocialLoginView): # if you want to use Authorization Code Grant, use this
    adapter_class = GoogleOAuth2Adapter
    callback_url = CALLBACK_URLS["google"]
    client_class = OAuth2Client

class GoogleConnect(SocialConnectView): # for connecting social accounts to already logged-in users
    permission_classes = [permissions.IsAuthenticated]

    adapter_class = GoogleOAuth2Adapter
    callback_url = CALLBACK_URLS["google"]
    client_class = OAuth2Client

# class UpdateYouTubeChannelView(APIView):
#     permission_classes = [permissions.IsAuthenticated]

#     def patch(self, request):
#         user = request.user
#         youtube_channel = request.data.get("youtube_channel")
#         if youtube_channel is not None:
#             user.youtube_channel = youtube_channel
#             user.save()
#             return Response({"message": "YouTube channel updated successfully."}, status=status.HTTP_200_OK)
#         return Response({"error": "YouTube channel is required."}, status=status.HTTP_400_BAD_REQUEST)
    
class SocialAccountListViewExtended(SocialAccountListView):
    serializer_class = SocialAccountSerializerExtended

    def get_queryset(self):
        return SocialAccount.objects.filter(user=self.request.user).order_by('provider')
    

class UpdateYouTubeDisplayView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request):
        social_account_id = request.data.get("social_account_id")
        youtube_display = request.data.get("youtube_display")
        if youtube_display is None:
            return Response({"error": "youtube_display is required."}, status=status.HTTP_400_BAD_REQUEST)
        try:
            extended_account = ExtendedSocialAccount.objects.get(
                social_account_id=social_account_id,
                social_account__user=request.user,
            )
            extended_account.youtube_display = youtube_display
            extended_account.save()
            return Response({"message": "YouTube display updated successfully."}, status=status.HTTP_200_OK)
        except ExtendedSocialAccount.DoesNotExist:
            return Response({"error": "ExtendedSocialAccount not found."}, status=status.HTTP_404_NOT_FOUND)


class UpdateSocialAccountExtraView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request):
        social_account_id = request.data.get("social_account_id")
        extra_data = request.data.get("extra_data", {})
        try:
            social_account = SocialAccount.objects.get(id=social_account_id, user=request.user)
            social_account.extra_data.update(extra_data)
            social_account.save()
            return Response({"message": "Social account extra data updated successfully."}, status=status.HTTP_200_OK)
        except SocialAccount.DoesNotExist:
            return Response({"error": "Social account not found."}, status=status.HTTP_404_NOT_FOUND)
    
    
# MISC VIEWS
def get_user_session(request):
    user = request.session.get('user')
    tokens = request.session.get('tokens')
    if user and tokens:
        return JsonResponse({"user": user, "tokens": tokens})
    return HttpResponseNotFound()


class UpdateSessionToken(APIView):
    def post(self, request):
        tokens = request.data.get('tokens', None)
        if tokens:
            request.session['tokens'] = tokens
            request.session.save()
            return Response("Successfully updated token")
        return HttpResponseNotFound("No token provided")


class RefreshSessionToken(APIView):

    def post(self, request):
        response1 = requests.post(f"{BASE_URL}/accounts/token/refresh/", headers={'referer': f"{BASE_URL}"}, data={'refresh': request.data.get('refresh', '')}, verify=False)
        print(response1.status_code)
        print(response1.json())
        if response1.status_code != 200:
            return Response("Failed to refresh token", status=400)
        print(request.COOKIES.get('sessionid'))
        csrf_token = get_token(request)
        response2 = requests.post(f"{BASE_URL}/accounts/session/update_token/", headers={'Content-Type': 'application/json', 'Cookie': f"csrftoken={csrf_token}; sessionid={request.COOKIES.get('sessionid')}", 'X-CSRFToken': f"{csrf_token}", 'referer': f"{BASE_URL}"}, data=json.dumps({'tokens': response1.json()}), verify=False)
        print(response2.status_code)
        print(response2.json())
        if response2.status_code != 200:
            return Response("Failed to update token", status=400)
        return JsonResponse(data=response1.json())


class AccountVerificationView(APIView):
    def post(self, request):
        token = request.kwargs.get('token', '')
        try:
            uid = force_str(urlsafe_base64_decode(token))
            user = User.objects.get(token=uid)
            user.verified = True
            user.save()
            return HttpResponse('Thank you for your email confirmation. Now you can login your account.')
        except(TypeError, ValueError, OverflowError, User.DoesNotExist):
            return HttpResponse('Activation link is invalid!')
