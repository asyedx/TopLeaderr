from django.conf import settings
from django.conf.urls.static import static
from Subscription.views import CreateSubscriptionView, GetSubscriptionView, GetMySubscriptionsView, \
    GetUserSubscriptionsView, DeleteSubscriptionView, DeleteSubscriptionLookupView, UpdateSubscriptionColorView
from django.urls import path

urlpatterns = [
    path('subscribe/', CreateSubscriptionView.as_view()),
    path('<int:subscription_id>/', GetSubscriptionView.as_view()),
    path('<int:subscription_id>/color/', UpdateSubscriptionColorView.as_view()),
    path('<int:subscription_id>/unsubscribe/', DeleteSubscriptionView.as_view()),
    path('<int:subscription_id>/lookup_unsubscribe/', DeleteSubscriptionLookupView.as_view()),
    path('mysubscriptions/', GetMySubscriptionsView.as_view()),
    path('<int:user>/subscriptions/', GetUserSubscriptionsView.as_view()),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
