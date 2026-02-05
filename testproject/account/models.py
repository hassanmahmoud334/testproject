from django.db import models


class Usage(models.Model):
    """Model to store usage records from the external API"""
    usage_id = models.IntegerField(unique=True, help_text="ID from external API")
    usage = models.FloatField(help_text="Usage value")
    timestamp = models.DateTimeField(help_text="Timestamp of usage record")
    created_at = models.DateTimeField(auto_now_add=True, help_text="When this record was stored locally")

    class Meta:
        ordering = ['-timestamp']
        verbose_name_plural = "Usage records"

    def __str__(self):
        return f"Usage {self.usage} at {self.timestamp}"
