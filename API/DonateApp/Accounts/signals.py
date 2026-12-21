import requests
from django.db.models.signals import post_save
from django.dispatch import receiver
from allauth.socialaccount.models import SocialAccount
from allauth.socialaccount.signals import social_account_added, social_account_updated
from .models import ExtendedSocialAccount


def _is_google_account(social_account):
    if social_account.provider in ("google", "1"):
        return True
    try:
        return social_account.get_provider().id == "google"
    except Exception:
        return False


def _fetch_and_save_youtube_channel(sociallogin):
    social_account = getattr(sociallogin, "account", None)
    token = getattr(getattr(sociallogin, "token", None), "token", None)
    if not social_account or not token or not _is_google_account(social_account):
        return

    try:
        response = requests.get(
            "https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true",
            headers={"Authorization": f"Bearer {token}"},
            timeout=5,
        )
        if response.status_code == 200:
            data = response.json()
            items = data.get("items")
            if items:
                channel_id = items[0].get("id")
                channel_title = items[0].get("snippet", {}).get("title")
                if channel_id:
                    youtube_channel = f"https://youtube.com/channel/{channel_id}"
                    social_account.extra_data["youtube_channel"] = youtube_channel
                    if channel_title:
                        social_account.extra_data["youtube_channel_title"] = channel_title
                    social_account.save(update_fields=["extra_data"])
                    print(f"Saved YouTube channel: {youtube_channel}")
            else:
                print("YouTube API returned no channels for this Google account.")
        else:
            print(f"YouTube API error {response.status_code}: {response.text}")
    except Exception as e:
        print(f"Failed to fetch YouTube channel: {e}")


@receiver(post_save, sender=SocialAccount)
def create_extended_social_account(sender, instance, created, **kwargs):
    if created:
        ExtendedSocialAccount.objects.get_or_create(social_account=instance)


@receiver(social_account_added)
def fetch_youtube_on_social_added(request, sociallogin, **kwargs):
    _fetch_and_save_youtube_channel(sociallogin)


@receiver(social_account_updated)
def fetch_youtube_on_social_updated(request, sociallogin, **kwargs):
    _fetch_and_save_youtube_channel(sociallogin)
