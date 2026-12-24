from django.db.models import Sum
from rest_framework import serializers

from Accounts.models import UserProfile
from Donation.models import Donation


class DonationSerializer(serializers.ModelSerializer):
    from_username = serializers.CharField(source='from_account.username', read_only=True)
    to_username = serializers.CharField(source='to_account.username', read_only=True)

    class Meta:
        model = Donation
        fields = [
            'id',
            'from_account',
            'from_username',
            'to_account',
            'to_username',
            'amount',
            'from_subscription',
            'timestamp',
        ]
        extra_kwargs = {'from_subscription': {'required': False}}


class CreatorSerializer(serializers.ModelSerializer):
    total_donations_received = serializers.SerializerMethodField()
    top_donors = serializers.SerializerMethodField()

    def get_total_donations_received(self, obj):
        return obj.total_donations_received or 0

    def get_top_donors(self, obj):
        request = self.context.get('request')
        donors = (
            UserProfile.objects.filter(donations_given__to_account=obj)
            .annotate(total_given=Sum('donations_given__amount'))
            .order_by('-total_given')[:5]
        )
        results = []
        for donor in donors:
            avatar_url = None
            if donor.avatar:
                avatar_url = (
                    request.build_absolute_uri(donor.avatar.url)
                    if request
                    else donor.avatar.url
                )
            results.append(
                {
                    'id': donor.id,
                    'username': donor.username,
                    'avatar': avatar_url,
                    'verified': bool(donor.verified),
                    'score': donor.total_given or 0,
                }
            )
        return results

    class Meta:
        model = UserProfile
        fields = ('id', 'username', 'avatar', 'verified', 'total_donations_received', 'top_donors')


class DonorSerializer(serializers.ModelSerializer):
    total_donations_given = serializers.SerializerMethodField()

    def get_total_donations_given(self, obj):
        return obj.total_donations_given or 0

    class Meta:
        model = UserProfile
        fields = ('id', 'username', 'avatar', 'verified', 'total_donations_given')
