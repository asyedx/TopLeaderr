import requests
from django.conf import settings
from allauth.account.adapter import DefaultAccountAdapter
from allauth.socialaccount.adapter import DefaultSocialAccountAdapter
from allauth.socialaccount.models import SocialToken
from .models import ExtendedSocialAccount, UserProfile
from django.core.exceptions import ValidationError

class CustomAccountAdapter(DefaultAccountAdapter):

    def send_confirmation_mail(self, request, emailconfirmation, signup):
        activate_url = self.get_email_confirmation_url(request, emailconfirmation)
        ctx = {
            "user": emailconfirmation.email_address.user,
            "activate_url": activate_url,
            "key": emailconfirmation.key,
        }
        email_template = "account/email/email_confirmation"
        self.send_mail(email_template, emailconfirmation.email_address.email, ctx)

class CustomSocialAccountAdapter(DefaultSocialAccountAdapter):
    def pre_social_login(self, request, sociallogin):
        # Allow already-linked social accounts to log in normally
        if sociallogin.is_existing:
            return

        # Extract the email from the social account
        email = sociallogin.account.extra_data.get("email")
        if not email:
            raise ValidationError("No email has been provided.")

        try:
            existing_user = UserProfile.objects.get(email=email)
            # Allow a logged-in user to connect a social account matching their own email
            if request.user.is_authenticated and existing_user.id == request.user.id:
                return

            # Abort if the email is already registered to another user
            raise ValidationError(
                "An account already exists with this email address."
            )
        except UserProfile.DoesNotExist:
            return

    def save_user(self, request, sociallogin, form=None):
        """
        Saves a newly signed-up social login and ensures the `display` field is managed.
        """
        user = super().save_user(request, sociallogin, form)
        social_account = sociallogin.account

        # Ensure the extended social account exists
        extended_account, _ = ExtendedSocialAccount.objects.get_or_create(
            social_account=social_account
        )
        extended_account.display = True
        extended_account.save()

        from .signals import _fetch_and_save_youtube_channel
        _fetch_and_save_youtube_channel(sociallogin)

        # Update allauth's cached flag so dj-rest-auth recognizes the newly created user
        sociallogin._is_existing = True

        return user
