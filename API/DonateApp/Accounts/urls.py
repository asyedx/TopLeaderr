from django.conf import settings
from django.conf.urls.static import static
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from django.views.decorators.csrf import csrf_exempt
from allauth.socialaccount.views import ConnectionsView

from Accounts.views import DeleteAccountView, GetAccountView, GoogleConnect, GoogleLogin, SocialAccountListViewExtended, \
    get_user_session, UpdateSessionToken, GetWalletView, UpdateWalletView, CreateStripeAccountView, \
    GetMyStripeAccountView, RefreshStripeAccountLinkView, CreateDestinationCharge, GetTagsView, \
    UpdateTagsView, DeleteStripeAccountView, GrantModerator, \
    RevokeModerator, hello, RefreshSessionToken, AccountVerificationView, GetAccountUsernameView, PasswordResetConfirmView, UpdateYouTubeDisplayView, UpdateSocialAccountExtraView, SearchUsersView
from dj_rest_auth.registration.views import (
    SocialAccountListView, SocialAccountDisconnectView
)
from django.urls import path

# from allauth.account.views import LoginView, LogoutView, SignupView


urlpatterns = [
    path('hello/', csrf_exempt(hello)),
    path('user/id-fetch/<int:id>/', GetAccountView.as_view()),
    path('user/username-fetch/<str:user>/', GetAccountUsernameView.as_view()),
    path('search/', SearchUsersView.as_view(), name='user_search'),
    path('socialaccounts/', SocialAccountListViewExtended.as_view(), name='social_account_list'),
    path('socialaccounts/<int:pk>/disconnect/', SocialAccountDisconnectView.as_view(), name='social_account_disconnect'),
    path('socialaccounts-views/', ConnectionsView.as_view(), name='socialaccount_connections'),
    path('dj-rest-auth/google/', GoogleLogin.as_view(), name='google_login'),
    path('dj-rest-auth/google/connect/', GoogleConnect.as_view(), name='google_connect'),
    path("update-youtube-display/", UpdateYouTubeDisplayView.as_view(), name="update-youtube-display"),
    path("update-social-extra/", UpdateSocialAccountExtraView.as_view(), name="update-social-extra"),
    # path("update-youtube-channel/", UpdateYouTubeChannelView.as_view(), name="update-youtube-channel"),
    # path('<int:pk>/delete/', DeleteAccountView.as_view()),
    path('user/wallet/', GetWalletView.as_view()),
    path('user/wallet/update/', UpdateWalletView.as_view()),
    path('user/stripe/create/', CreateStripeAccountView.as_view()),
    path('user/stripe/account/', GetMyStripeAccountView.as_view()),
    path('user/stripe/reauth/', RefreshStripeAccountLinkView.as_view()),
    path('user/stripe/checkout/destination/', CreateDestinationCharge.as_view()),
    path('user/stripe/delete/', DeleteStripeAccountView.as_view()),
    path('user/tags/', GetTagsView.as_view()),
    path('user/tags/update/', UpdateTagsView.as_view()),
    # path('creator/<int:user>/grant_mod/', GrantModerator.as_view()),
    # path('creator/<int:user>/revoke_mod/', RevokeModerator.as_view()),
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('token/update_refresh/', RefreshSessionToken.as_view(), name='token_refresh'),
    path('session/', get_user_session),
    path('session/update_token/', UpdateSessionToken.as_view()),
    path('verify_token/<int:token>/', AccountVerificationView.as_view()),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
