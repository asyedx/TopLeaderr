# from django.contrib.auth.password_validation import validate_password
from dj_rest_auth.serializers import PasswordResetSerializer
from django.contrib.sites.shortcuts import get_current_site
from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.urls import path
from rest_framework import serializers
from django.contrib.auth.models import User
from Accounts.models import UserProfile, Wallet, Tag, Moderator
from Accounts.tokens import make_token
from DonateApp.settings import BASE_URL, BASE_SITE_URL
from allauth.account.utils import setup_user_email
from django.contrib.auth.password_validation import CommonPasswordValidator, MinimumLengthValidator, validate_password
from allauth.account.utils import user_pk_to_url_str
from dj_rest_auth.registration.serializers import SocialAccountSerializer
from allauth.socialaccount.models import SocialAccount
from .models import ExtendedSocialAccount

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True)
    password2 = serializers.CharField(write_only=True, required=True)
    socialinfo = serializers.SerializerMethodField(read_only=True)
    has_usable_password = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = UserProfile
        fields = [
            'id', 'username', 'first_name', 'last_name', 'email',
            'password', 'avatar', 'password2', 'creator', 'bio',
            'verified', 'socialinfo', 'has_usable_password',
        ]
        extra_kwargs = {
            'username': {'required': True},
            'first_name': {'required': True},
            'last_name': {'required': True},
            'password': {'required': True},
            'email': {'required': True},
            'avatar': {'required': False},
            'creator': {'required': False},
            'bio': {'required': False},
        }

    def get_verified(self, obj):
        return obj.verified

    def get_has_usable_password(self, obj):
        return obj.has_usable_password()

    def get_socialinfo(self, obj):
        socialinfo = {}
        for account in SocialAccount.objects.filter(user=obj):
            if account.provider in ('google', '1'):
                extended = getattr(account, 'extended', None)
                youtube_display = bool(extended and extended.youtube_display)
                youtube_channel = account.extra_data.get('youtube_channel')
                if youtube_display and youtube_channel:
                    socialinfo['google'] = {
                        'youtube_display': True,
                        'extra_data': {
                            'youtube_channel': youtube_channel,
                            'youtube_channel_title': account.extra_data.get('youtube_channel_title'),
                        },
                    }
        return socialinfo or None
    
    def validate(self, attrs):
        password = attrs.get('password')
        password2 = attrs.pop('password2')
        validate_password(password, user=None, password_validators=[CommonPasswordValidator(), MinimumLengthValidator()])
        if password != password2:
            raise serializers.ValidationError({"password": "Password fields didn't match."})
        return attrs

    def custom_signup(self, request, user):
        pass
    
    def save(self, request):
        user = UserProfile.objects.create_user(**self.validated_data)
        user.save()
        self.custom_signup(request, user)
        setup_user_email(request, user, [])
        print("created user!")
        return user

class UpdateSerializer(serializers.ModelSerializer):
    has_usable_password = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = UserProfile
        fields = [
            'id', 'username', 'first_name', 'last_name', 'email',
            'avatar', 'creator', 'bio', 'verified', 'has_usable_password',
        ]
        extra_kwargs = {
            'username': {'required': False},
            'first_name': {'required': False},
            'last_name': {'required': False},
            'email': {'required': False},
            'avatar': {'required': False},
            'creator': {'required': False},
            'bio': {'required': False},
            'verified': {'required': False}
        }

    def get_has_usable_password(self, obj):
        return obj.has_usable_password()

class CustomPasswordResetSerializer(PasswordResetSerializer):

    def custom_url_generator(self, request, user, temp_key):
        return f"{BASE_SITE_URL}/reset-password/{user_pk_to_url_str(user)}/{temp_key}"
    
    def get_email_options(self):
        return {
            'url_generator': self.custom_url_generator,
        }    

class WalletSerializer(serializers.ModelSerializer):

    class Meta:
        model = Wallet
        fields = ['account_id', 'coins', 'coins_received']


class TagSerializer(serializers.ModelSerializer):

    class Meta:
        model = Tag
        fields = ['name']

        extra_kwargs = {
            'name': {'required': False},
        }


class ModeratorSerializer(serializers.ModelSerializer):

    class Meta:
        model = Moderator
        fields = ['moderator', 'creator']


class SocialAccountSerializerExtended(SocialAccountSerializer):
    """
    serialize allauth SocialAccounts for use with a REST API
    """
    youtube_display = serializers.SerializerMethodField()

    def get_youtube_display(self, obj):
        try:
            extended = ExtendedSocialAccount.objects.get(social_account=obj.id)
            return extended.youtube_display
        except ExtendedSocialAccount.DoesNotExist:
            return False

    class Meta:
        model = SocialAccount
        fields = (
            'id',
            'provider',
            'uid',
            'last_login',
            'date_joined',
            'extra_data',
            'youtube_display'
        )
