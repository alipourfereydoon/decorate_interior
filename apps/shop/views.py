from django.shortcuts import get_object_or_404, render
from .models import Category, Product

def product_list(request):
    products = Product.objects.filter(available=True).select_related("category")
    categories = Category.objects.all()
    category_slug = request.GET.get("category")
    query = request.GET.get("q", "").strip()
    if category_slug:
        products = products.filter(category__slug=category_slug)
    if query:
        products = products.filter(name__icontains=query)
    return render(request, "shop/listing.html", {
        "products": products, "categories": categories,
        "selected_category": category_slug, "query": query,
    })

def product_detail(request, slug):
    product = get_object_or_404(Product.objects.select_related("category"), slug=slug, available=True)
    return render(request, "shop/detail.html", {"product": product})

def product_filter(request, slug):
    category = get_object_or_404(Category, slug=slug)
    products = Product.objects.filter(category=category, available=True).select_related("category")
    return render(request, "shop/listing.html", {
        "products": products, "categories": Category.objects.all(),
        "selected_category": slug, "active_category": category,
    })
