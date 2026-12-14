"""loaddata có chốt bảo vệ database nghiệp vụ (xem core/db_an_toan.py)."""
from django.core.management.commands.loaddata import Command as DjangoLoaddata
from django.db import connections

from core.db_an_toan import kiem_tra_lenh_ghi


class Command(DjangoLoaddata):
    def handle(self, *args, **options):
        ten_db = connections[options["database"]].settings_dict["NAME"]
        kiem_tra_lenh_ghi("loaddata", ten_db, stdout=self.stdout)
        return super().handle(*args, **options)
