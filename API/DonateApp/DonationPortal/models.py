from django.db import models
from django.db.models import RESTRICT, CASCADE, SET_NULL


class Wishlist(models.Model):
    users = models.ManyToManyField("Accounts.UserProfile", related_name='wishlists')


class LiveChat(models.Model):
    visible = models.BooleanField(default=False)


class Chat(models.Model):
    author = models.ForeignKey("Accounts.UserProfile", blank=False, null=True, on_delete=SET_NULL, related_name='chats')
    livechat = models.ForeignKey(to=LiveChat, on_delete=RESTRICT, related_name='chats')
    content = models.CharField(max_length=100)
    likes = models.IntegerField(default=0)
    dislikes = models.IntegerField(default=0)
    persist = models.BooleanField(default=False)
    timestamp = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.author} commented {self.content} on {self.livechat}, {self.likes} likes, {self.dislikes} dislikes"


class DonationPortal(models.Model):
    livechat = models.OneToOneField(to=LiveChat, blank=False, null=True, on_delete=RESTRICT, related_name='donation_portal')
    wishlist = models.OneToOneField(to=Wishlist, blank=False, null=True, on_delete=RESTRICT, related_name='donation_portal')
    live_viewcount = models.IntegerField(default=0)

    def save(self, **kwargs):
        if not self.livechat:
            livechat = LiveChat()
            livechat.save()
            self.livechat = livechat
        if not self.wishlist:
            wishlist = Wishlist()
            wishlist.save()
            self.wishlist = wishlist
        super().save(**kwargs)

