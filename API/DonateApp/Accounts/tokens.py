from django.utils.http import urlsafe_base64_encode
from Accounts.models import UserProfile
from rest_framework_simplejwt.tokens import RefreshToken
from django.utils.encoding import force_bytes
from django.contrib.auth.tokens import PasswordResetTokenGenerator
import six


def create_jwt_pair_for_user(user: UserProfile):
    refresh = RefreshToken.for_user(user)
    tokens = {"access": str(refresh.access_token), "refresh": str(refresh)}
    return tokens


def make_token(key):
    urlsafe_base64_encode(force_bytes(key))

