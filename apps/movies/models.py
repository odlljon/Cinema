from django.core.exceptions import ValidationError
from django.db import models
from django.utils.translation import gettext_lazy as _

from apps.base.models import BaseModel, media_upload_to


def validate_video_size(file):
    max_size_mb = 500
    max_size_bytes = max_size_mb * 1024 * 1024
    if file.size > max_size_bytes:
        raise ValidationError(
            _("Video hajmi %(max_mb)s MB dan oshmasligi kerak!") % {"max_mb": max_size_mb}
        )


class Category(BaseModel):
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name = 'Category'
        verbose_name_plural = 'Categories'

    def __str__(self):
        return self.name


class Genre(BaseModel):
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name = 'Genre'
        verbose_name_plural = 'Genres'

    def __str__(self):
        return self.name


class Country(BaseModel):
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name = 'Country'
        verbose_name_plural = 'Countries'

    def __str__(self):
        return self.name


class Person(BaseModel):
    name = models.CharField(max_length=100)
    image = models.ImageField(upload_to='persons/', blank=True, null=True)
    bio = models.TextField(blank=True, null=True)

    class Meta:
        verbose_name = 'Person'
        verbose_name_plural = 'Persons'

    def __str__(self):
        return self.name


class Movie(BaseModel):
    title = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True, null=True)
    release_date = models.DateField()
    duration = models.PositiveIntegerField(blank=True, null=True)
    age_limit = models.PositiveIntegerField(default=0)
    video_url = models.URLField(blank=True, null=True)
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='movies')
    genres = models.ManyToManyField(Genre, related_name='movies', blank=True)
    country = models.ForeignKey(Country, on_delete=models.CASCADE, related_name='movies')
    director = models.ManyToManyField(Person, related_name='directed_movies', blank=True)
    actors = models.ManyToManyField(Person, related_name='acted_movies', blank=True)
    is_published = models.BooleanField(default=False)
    image = models.ImageField(upload_to='movies/posters/', blank=True, null=True)
    is_series = models.BooleanField(default=False)

    class Meta:
        verbose_name = 'Movie'
        verbose_name_plural = 'Movies'

    def __str__(self):
        return self.title


class Season(BaseModel):
    movie = models.ForeignKey(Movie, on_delete=models.CASCADE, related_name='seasons')
    season_number = models.PositiveIntegerField()  # 1, 2, 3-fasl
    title = models.CharField(max_length=200, blank=True, null=True)

    class Meta:
        verbose_name = 'Season'
        verbose_name_plural = 'Seasons'

    def __str__(self):
        return f"{self.movie.title} - {self.season_number}-fasl"


class Episode(BaseModel):
    season = models.ForeignKey(Season, on_delete=models.CASCADE, related_name='episodes')
    episode_number = models.PositiveIntegerField()  # 1, 2, 3-qism
    title = models.CharField(max_length=200, blank=True, null=True)
    video_file = models.FileField(
        upload_to=media_upload_to,
        blank=True,
        null=True,
        validators=[validate_video_size],
    )
    duration = models.PositiveIntegerField(blank=True, null=True)

    class Meta:
        verbose_name = 'Episode'
        verbose_name_plural = 'Episodes'

    def __str__(self):
        return f"{self.season} | {self.episode_number}-qism"