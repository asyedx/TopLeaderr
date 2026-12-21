from datetime import datetime, timedelta
from django.utils import timezone
from django.db.models import Q, Sum
from rest_framework.generics import ListAPIView, get_object_or_404

from Accounts.models import UserProfile, Wallet
from Accounts.serializers import WalletSerializer, UserSerializer
from Donation.models import Donation
from Donation.serializers import DonationSerializer, CreatorSerializer, DonorSerializer


class GetAllTimeDonationsView(ListAPIView):
    serializer_class = DonationSerializer

    def get_queryset(self):
        queryset = Donation.objects.all()
        queryset = queryset.order_by('-amount')
        return queryset


class GetMonthlyDonationsView(ListAPIView):
    serializer_class = DonationSerializer

    def get_queryset(self):
        today = timezone.make_aware(datetime.today())
        current_month_start = today.replace(day=1)
        if current_month_start.month == 12:
            current_month_end = current_month_start.replace(year=current_month_start.year + 1, month=1,
                                                            day=1) - timezone.timedelta(days=1)
        else:
            current_month_end = current_month_start.replace(month=current_month_start.month + 1,
                                                            day=1) - timezone.timedelta(days=1)
        return Donation.objects.filter(timestamp__range=(current_month_start, current_month_end)).order_by('-amount')


class GetDailyDonationsView(ListAPIView):
    serializer_class = DonationSerializer

    def get_queryset(self):
        last_day = timezone.make_aware(datetime.now(), timezone.get_current_timezone()) - timedelta(hours=24)
        return Donation.objects.filter(timestamp__gte=last_day).order_by('-amount')


class GetAllTimeUsersView(ListAPIView):
    serializer_class = WalletSerializer

    def get_queryset(self):
        queryset = Wallet.objects.all()
        queryset = queryset.order_by('-coins')
        return queryset


class GetMonthlyUsersView(ListAPIView):
    serializer_class = WalletSerializer

    def get_queryset(self):
        today = timezone.make_aware(datetime.today())
        current_month_start = today.replace(day=1)
        if current_month_start.month == 12:
            current_month_end = current_month_start.replace(year=current_month_start.year + 1, month=1,
                                                            day=1) - timezone.timedelta(days=1)
        else:
            current_month_end = current_month_start.replace(month=current_month_start.month + 1,
                                                            day=1) - timezone.timedelta(days=1)
        return Wallet.objects.filter(owner__date_joined__range=(current_month_start, current_month_end)).order_by('-coins')


class GetDailyUsersView(ListAPIView):
    serializer_class = WalletSerializer

    def get_queryset(self):
        last_day = timezone.make_aware(datetime.now(), timezone.get_current_timezone()) - timedelta(hours=24)
        return Wallet.objects.filter(owner__date_joined__gte=last_day).order_by('-coins')


class GetAllTimeCreatorsView(ListAPIView):
    serializer_class = CreatorSerializer

    def get_queryset(self):
        return (
            UserProfile.objects.filter(creator=True)
            .annotate(total_donations_received=Sum('donations_received__amount'))
            .order_by('-total_donations_received')
        )


class GetMonthlyCreatorsView(ListAPIView):
    serializer_class = CreatorSerializer

    def get_queryset(self):
        now = timezone.now()
        current_month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        return (
            UserProfile.objects.filter(
                creator=True,
                donations_received__timestamp__gte=current_month_start,
            )
            .annotate(
                total_donations_received=Sum(
                    'donations_received__amount',
                    filter=Q(donations_received__timestamp__gte=current_month_start),
                )
            )
            .order_by('-total_donations_received')
        )


class GetDailyCreatorsView(ListAPIView):
    serializer_class = CreatorSerializer

    def get_queryset(self):
        last_day = timezone.now() - timedelta(hours=24)
        return (
            UserProfile.objects.filter(
                creator=True,
                donations_received__timestamp__gte=last_day,
            )
            .annotate(
                total_donations_received=Sum(
                    'donations_received__amount',
                    filter=Q(donations_received__timestamp__gte=last_day),
                )
            )
            .order_by('-total_donations_received')
        )


class GetAllTimeCreatorDonorsView(ListAPIView):
    serializer_class = DonorSerializer

    def get_queryset(self):
        creator = get_object_or_404(UserProfile, pk=self.kwargs.get('creator', ''))
        queryset = UserProfile.objects.filter(donations_given__to_account=creator).annotate(total_donations_given=Sum('donations_given__amount')).order_by('-total_donations_given')
        return queryset


class GetMonthlyCreatorDonorsView(ListAPIView):
    serializer_class = DonorSerializer

    def get_queryset(self):
        creator = get_object_or_404(UserProfile, pk=self.kwargs.get('creator', ''))
        today = timezone.make_aware(datetime.today())
        current_month_start = today.replace(day=1)
        if current_month_start.month == 12:
            current_month_end = current_month_start.replace(year=current_month_start.year + 1, month=1,
                                                            day=1) - timezone.timedelta(days=1)
        else:
            current_month_end = current_month_start.replace(month=current_month_start.month + 1,
                                                            day=1) - timezone.timedelta(days=1)
        print("here")
        return UserProfile.objects.filter(donations_given__to_account=creator, donations_given__timestamp__range=(current_month_start, current_month_end)).annotate(total_donations_given=Sum('donations_given__amount')).order_by('-total_donations_given')


class GetDailyCreatorDonorsView(ListAPIView):
    serializer_class = DonorSerializer

    def get_queryset(self):
        creator = get_object_or_404(UserProfile, pk=self.kwargs.get('creator', ''))
        last_day = timezone.make_aware(datetime.now(), timezone.get_current_timezone()) - timedelta(hours=24)
        return UserProfile.objects.filter(donations_given__to_account=creator, donations_given__timestamp__gte=last_day).annotate(total_donations_given=Sum('donations_given__amount')).order_by('-total_donations_given')
