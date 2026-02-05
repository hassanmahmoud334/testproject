from django.urls import path
from . import views

app_name = 'account'

urlpatterns = [
    path('', views.dashboard, name='dashboard'),
    path('api/simulate-usage/', views.simulate_usage, name='simulate_usage'),
    path('api/usage-data/', views.fetch_usage_data, name='fetch_usage_data'),
]
