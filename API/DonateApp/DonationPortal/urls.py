from django.conf import settings
from django.conf.urls.static import static
from DonationPortal.views import GetLiveChatView, UpdateLiveChatView, GetChatView, GetMyChatsView, GetUserChatsView, \
    GetWishlistView, JoinWishlistView, LeaveWishlistView, CreatorLiveChatMessagesView
from django.urls import path

urlpatterns = [
    path('creator/<int:creator_id>/chats/', CreatorLiveChatMessagesView.as_view(), name='creator_livechat_messages'),
    path('<int:portal_id>/livechat/', GetLiveChatView.as_view()),
    path('<int:portal_id>/livechat/edit/', UpdateLiveChatView.as_view()),
    path('chat/<int:chat_id>/', GetChatView.as_view()),
    path('chat/mychats/', GetMyChatsView.as_view()),
    path('chat/<int:user>/chats/', GetUserChatsView.as_view()),
    path('<int:portal_id>/wishlist/', GetWishlistView.as_view()),
    path('<int:portal_id>/wishlist/join/', JoinWishlistView.as_view()),
    path('<int:portal_id>/wishlist/leave/', LeaveWishlistView.as_view()),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
