from django.conf import settings
from django.conf.urls.static import static
from Dashboard.views import GetAllTimeDonationsView, GetMonthlyDonationsView, GetDailyDonationsView, \
    GetAllTimeUsersView, GetMonthlyUsersView, GetDailyUsersView, GetAllTimeCreatorsView, GetMonthlyCreatorsView, \
    GetDailyCreatorsView, GetAllTimeCreatorDonorsView, GetMonthlyCreatorDonorsView, GetDailyCreatorDonorsView
from django.urls import path

urlpatterns = [
    path('all_time_donations/', GetAllTimeDonationsView.as_view()),
    path('monthly_donations/', GetMonthlyDonationsView.as_view()),
    path('daily_donations/', GetDailyDonationsView.as_view()),
    path('all_time_users/', GetAllTimeUsersView.as_view()),
    path('monthly_users/', GetMonthlyUsersView.as_view()),
    path('daily_users/', GetDailyUsersView.as_view()),
    path('all_time_creators/', GetAllTimeCreatorsView.as_view()),
    path('monthly_creators/', GetMonthlyCreatorsView.as_view()),
    path('daily_creators/', GetDailyCreatorsView.as_view()),
    path('<int:creator>/all_time_donors/', GetAllTimeCreatorDonorsView.as_view()),
    path('<int:creator>/monthly_donors/', GetMonthlyCreatorDonorsView.as_view()),
    path('<int:creator>/daily_donors/', GetDailyCreatorDonorsView.as_view()),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
