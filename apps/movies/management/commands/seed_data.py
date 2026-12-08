
from django.core.management.base import BaseCommand
from django.utils.text import slugify

from apps.movies.models import Country, Genre, Category


class Command(BaseCommand):
    help = "Kino loyihasi uchun boshlang'ich ma'lumotlarni qo'shish"

    def create_items(self, model, items):
        for name in items:
            slug = slugify(name)

            obj, created = model.objects.get_or_create(
                name=name,
                defaults={"slug": slug}
            )

            # Agar slug bo'sh bo'lsa, uni avtomatik to'ldirish
            if not obj.slug:
                obj.slug = slug
                obj.save(update_fields=["slug"])

            if created:
                self.stdout.write(f"+ {name} qo'shildi")
            else:
                self.stdout.write(f"✓ {name} avvaldan mavjud")

    def handle(self, *args, **kwargs):

        # DAVLATLAR
        davlatlar = [
            "USA",
            "United Kingdom",
            "South Korea",
            "Japan",
            "India",
            "France",
            "Germany",
            "Uzbekistan",
            "Canada",
            "Australia",
        ]

        # JANRLAR
        janrlar = [
            "Action",
            "Adventure",
            "Sci-Fi",
            "Drama",
            "Comedy",
            "Horror",
            "Thriller",
            "Romance",
            "Fantasy",
            "Animation",
            "Mystery",
            "Crime",
        ]

        # KATEGORIYALAR
        kategoriyalar = [
            "Movies",
            "TV Series",
            "Anime",
            "Cartoons",
            "Documentaries",
            "Short Films",
        ]

        self.stdout.write("\n=== DAVLATLAR ===")
        self.create_items(Country, davlatlar)

        self.stdout.write("\n=== JANRLAR ===")
        self.create_items(Genre, janrlar)

        self.stdout.write("\n=== KATEGORIYALAR ===")
        self.create_items(Category, kategoriyalar)

        self.stdout.write(
            self.style.SUCCESS(
                "\nBarcha boshlang'ich ma'lumotlar muvaffaqiyatli qo'shildi!"
            )
        )
