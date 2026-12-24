import stripe
from django.db import transaction
from django.http import JsonResponse
from rest_framework import permissions
from rest_framework.generics import CreateAPIView, get_object_or_404, RetrieveAPIView, ListAPIView
from rest_framework.views import APIView
from Accounts.models import UserProfile, Wallet
from DonateApp.settings import STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET
from Donation.models import Donation
from Donation.serializers import DonationSerializer
from Subscription.models import Subscription

stripe.api_key = STRIPE_SECRET_KEY


def _record_donation(from_account_id, to_account_id, amount, from_subscription=False, stripe_session_id=None):
    if stripe_session_id and Donation.objects.filter(stripe_session_id=stripe_session_id).exists():
        return Donation.objects.get(stripe_session_id=stripe_session_id)

    donor = UserProfile.objects.filter(pk=from_account_id).first()
    recipient = UserProfile.objects.filter(pk=to_account_id).first()
    if not donor or not recipient:
        return None
    amount_val = float(amount)
    with transaction.atomic():
        if stripe_session_id and Donation.objects.filter(stripe_session_id=stripe_session_id).exists():
            return Donation.objects.get(stripe_session_id=stripe_session_id)
        donation = Donation.objects.create(
            from_account=donor,
            to_account=recipient,
            amount=amount_val,
            from_subscription=from_subscription,
            stripe_session_id=stripe_session_id,
        )
        if donor.wallet:
            donor.wallet.coins += amount_val
            donor.wallet.save(update_fields=["coins"])
        if recipient.wallet:
            recipient.wallet.coins_received += amount_val
            recipient.wallet.save(update_fields=["coins_received"])
    return donation


def _sync_checkout_session(checkout_session):
    mode = checkout_session.get('mode')
    payment_status = checkout_session.get('payment_status')
    metadata = checkout_session.get('metadata') or {}
    session_id = checkout_session.get('id')

    if payment_status != 'paid':
        return False

    from_id = metadata.get('from_account')
    to_id = metadata.get('to_account')
    gift_recipient_id = metadata.get('gift_recipient')
    payment_type = metadata.get('payment_type')
    amount = metadata.get('amount')
    tier = metadata.get('tier') or 'bronze'

    if not from_id or not to_id:
        return False

    if payment_type == 'gift_subscription' and gift_recipient_id:
        gift_user = UserProfile.objects.filter(pk=gift_recipient_id).first()
        creator = UserProfile.objects.filter(pk=to_id).first()
        if gift_user and creator:
            Subscription.objects.update_or_create(
                from_account=gift_user,
                to_account=creator,
                defaults={'tier': tier},
            )
        if amount:
            _record_donation(
                from_id,
                to_id,
                amount,
                from_subscription=True,
                stripe_session_id=session_id,
            )
        return True

    if mode == 'subscription':
        donor = UserProfile.objects.filter(pk=from_id).first()
        recipient = UserProfile.objects.filter(pk=to_id).first()
        stripe_sub_id = checkout_session.get('subscription')
        if donor and recipient:
            defaults = {'tier': tier}
            if stripe_sub_id:
                defaults['stripe_subscription_id'] = str(stripe_sub_id)
            Subscription.objects.update_or_create(
                from_account=donor,
                to_account=recipient,
                defaults=defaults,
            )
        if amount:
            _record_donation(
                from_id,
                to_id,
                amount,
                from_subscription=True,
                stripe_session_id=session_id,
            )
        return True

    if mode == 'payment' and amount:
        _record_donation(
            from_id,
            to_id,
            amount,
            from_subscription=False,
            stripe_session_id=session_id,
        )
        return True

    return False


# call this after stripe payment API succeeds
class CreateDonationView(CreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = DonationSerializer

    def create(self, request, *args, **kwargs):
        donor_wallet = get_object_or_404(Wallet, owner=request.data.get('from_account', ''))
        recipient_wallet = get_object_or_404(Wallet, owner=request.data.get('to_account', ''))
        donor_wallet.coins += float(request.data.get('amount', ''))
        recipient_wallet.coins_received += float(request.data.get('amount', ''))
        donor_wallet.save()
        recipient_wallet.save()
        return super().create(request, *args, **kwargs)


class GetDonationView(RetrieveAPIView):
    serializer_class = DonationSerializer

    def get_object(self):
        return get_object_or_404(Donation, id=self.kwargs.get('donation_id', ''))


class GetMyDonationsView(ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = DonationSerializer

    def get_queryset(self):
        return Donation.objects.filter(from_account=self.request.user.id).order_by('-timestamp')


class GetUserDonationsView(ListAPIView):
    serializer_class = DonationSerializer

    def get_queryset(self):
        return Donation.objects.filter(from_account=self.kwargs.get('user', ''))


class VerifyCheckoutSessionView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        session_id = request.data.get('session_id')
        if not session_id:
            return JsonResponse({"success": False, "error": "session_id is required."}, status=400)
        try:
            checkout_session = stripe.checkout.Session.retrieve(session_id)
        except Exception as e:
            return JsonResponse({"success": False, "error": str(e)}, status=400)

        metadata = checkout_session.get('metadata') or {}
        if str(metadata.get('from_account')) != str(request.user.id):
            return JsonResponse({"success": False, "error": "Session does not belong to current user."}, status=403)

        recorded = _sync_checkout_session(checkout_session)
        return JsonResponse({"success": True, "recorded": recorded})


class StripeWebhook(APIView):
    permission_classes = []

    def post(self, request):
        payload = request.body
        event = request.data

        if STRIPE_WEBHOOK_SECRET:
            sig_header = request.headers.get('Stripe-Signature')
            try:
                event = stripe.Webhook.construct_event(
                    payload, sig_header, STRIPE_WEBHOOK_SECRET
                )
            except ValueError:
                return JsonResponse({"success": False, "error": "Invalid payload"}, status=400)
            except stripe.error.SignatureVerificationError as e:
                return JsonResponse({"success": False, "error": str(e)}, status=400)

        event_type = event.get('type') if isinstance(event, dict) else getattr(event, 'type', None)
        data_object = event['data']['object']

        if event_type == 'checkout.session.completed':
            _sync_checkout_session(data_object)
            return JsonResponse({"success": True})

        if event_type == 'invoice.paid':
            subscription_id = data_object.get('subscription')
            metadata = {}
            if subscription_id:
                try:
                    sub = stripe.Subscription.retrieve(subscription_id)
                    metadata = sub.get('metadata') or {}
                except Exception:
                    metadata = {}
            from_id = metadata.get('from_account')
            to_id = metadata.get('to_account')
            amount = metadata.get('amount')
            tier = metadata.get('tier') or 'bronze'
            if from_id and to_id:
                donor = UserProfile.objects.filter(pk=from_id).first()
                recipient = UserProfile.objects.filter(pk=to_id).first()
                if donor and recipient:
                    defaults = {'tier': tier}
                    if subscription_id:
                        defaults['stripe_subscription_id'] = str(subscription_id)
                    Subscription.objects.update_or_create(
                        from_account=donor,
                        to_account=recipient,
                        defaults=defaults,
                    )
                    if amount:
                        _record_donation(from_id, to_id, amount, from_subscription=True)
            return JsonResponse({"success": True})

        if event_type == 'customer.subscription.deleted':
            metadata = data_object.get('metadata') or {}
            from_id = metadata.get('from_account')
            to_id = metadata.get('to_account')
            if from_id and to_id:
                Subscription.objects.filter(from_account_id=from_id, to_account_id=to_id).delete()
            return JsonResponse({"success": True})

        if event_type == 'checkout.session.async_payment_failed':
            return JsonResponse({"success": False, "message": "Async payment failed"}, status=400)

        return JsonResponse({"success": True})
