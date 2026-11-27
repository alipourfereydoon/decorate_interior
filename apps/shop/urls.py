from django.urls import path
from . import views

app_name = "shop"
urlpatterns = [
    path("", views.product_list, name="list"),
    path("category/<slug:slug>/", views.product_filter, name="filter"),
    path("product/<slug:slug>/", views.product_detail, name="detail"),
]
