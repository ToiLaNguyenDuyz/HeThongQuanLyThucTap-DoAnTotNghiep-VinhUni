"""migrate có chốt bảo vệ database nghiệp vụ (xem core/db_an_toan.py)."""
from django.core.management.commands.migrate import Command as DjangoMigrate
from django.db import connections

from core.db_an_toan import kiem_tra_lenh_ghi


class Command(DjangoMigrate):
    def handle(self, *args, **options):
        ten_db = connections[options["database"]].settings_dict["NAME"]
        kiem_tra_lenh_ghi("migrate", ten_db, stdout=self.stdout)
        return super().handle(*args, **options)
