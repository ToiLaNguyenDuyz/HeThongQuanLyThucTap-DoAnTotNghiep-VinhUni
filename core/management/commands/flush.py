"""flush có chốt bảo vệ database nghiệp vụ (xem core/db_an_toan.py)."""
from django.core.management.commands.flush import Command as DjangoFlush
from django.db import connections

from core.db_an_toan import kiem_tra_lenh_ghi


class Command(DjangoFlush):
    def handle(self, *args, **options):
        ten_db = connections[options["database"]].settings_dict["NAME"]
        kiem_tra_lenh_ghi("flush", ten_db, stdout=self.stdout)
        return super().handle(*args, **options)
