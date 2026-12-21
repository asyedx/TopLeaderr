from django.conf import settings
from django.conf.urls.static import static
from Donation.views import CreateDonationView, GetDonationView, GetMyDonationsView, GetUserDonationsView, StripeWebhook, VerifyCheckoutSessionView
from django.urls import path

urlpatterns = [
    path('donate/', CreateDonationView.as_view()),
    path('<int:donation_id>/', GetDonationView.as_view()),
    path('mydonations/', GetMyDonationsView.as_view()),
    path('<int:user>/donations/', GetUserDonationsView.as_view()),
    path('verify-checkout/', VerifyCheckoutSessionView.as_view(), name='verify_checkout'),
    path('stripe-webhook/', StripeWebhook.as_view()),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    