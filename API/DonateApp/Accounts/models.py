from django.core.exceptions import ValidationError
from django.contrib.auth.models import AbstractUser
from DonationPortal.models import DonationPortal
from django_resized import ResizedImageField
from allauth.account.models import EmailAddress
from allauth.socialaccount.models import SocialAccount
from django.db import models
    
class Wallet(models.Model):
    account_id = models.CharField(null=True, blank=True, unique=True, max_length=255)
    coins = models.FloatField(default=0)
    coins_received = models.FloatField(default=0)

    def __str__(self):
        return f"wallet balance: score: {self.coins}, received: {self.coins_received}"


class Tag(models.Model):
    name = models.CharField(max_length=10, unique=True)

    def __str__(self):
        return f"tag {self.pk}: {self.name}"


class UserProfile(AbstractUser):
    avatar = ResizedImageField(size=[300, 300], blank=True, null=True, upload_to='uploads/', default='default/avatar.png')
    email = models.EmailField(blank=False, unique=True)
    wallet = models.OneToOneField(to=Wallet, null=True, default=None, on_delete=models.RESTRICT, related_name='owner')
    bio = models.TextField(max_length=500, blank=True)
    tags = models.ManyToManyField(to=Tag, blank=True)
    creator = models.BooleanField(default=False)
    donation_portal = models.OneToOneField(
        DonationPortal,
        null=True,
        default=None,
        on_delete=models.RESTRICT,
        related_name='owner'
    )

    @property
    def verified(self):
        return len(EmailAddress.objects.filter(user=self.pk, verified=True)) > 0
    
    def save(self, **kwargs):
        if not self.wallet:
            wallet = Wallet()
            wallet.save()
            self.wallet = wallet
        if not self.donation_portal:
            donation_portal = DonationPortal()
            donation_portal.save()
            self.donation_portal = donation_portal
        if not self.avatar:
            self.avatar = 'default/avatar.png'
        super().save(**kwargs)
        
    def __str__(self):
        return f"{self.username}"


class Moderator(models.Model):
    moderator = models.ManyToManyField(UserProfile, related_name='moderators', blank=True)
    creator = models.ManyToManyField(UserProfile, related_name='creators', blank=True)

    def __str__(self):
        return f"Moderators for {self.creator}"

    def clean(self):
        for creator in self.creator.all():
            if self.__class__.objects.filter(creator=creator).exclude(pk=self.pk).exists():
                raise ValidationError(f"{creator} is already associated with a moderator.")

    class Meta:
        verbose_name_plural = 'Moderators'

class ExtendedSocialAccount(models.Model):
    social_account = models.OneToOneField(SocialAccount, on_delete=models.CASCADE, related_name="extended")
    display = models.BooleanField(default=False)  # New field to track display preference
    youtube_display = models.BooleanField(default=False)  # Field to control YouTube info display

    def __str__(self):
        return f"ExtendedSocialAccount for {self.social_account}"
