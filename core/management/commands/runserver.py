"""
runserver tự chuẩn bị database phát triển.

Trước khi mở server (chỉ ở tiến trình chính, không lặp lại khi tự nạp lại code):
- In ra database đang dùng.
- Nếu là database phát triển (mặc định dev.sqlite3): tự migrate khi còn migration chưa áp,
  và tự dựng tài khoản demo (demo_khoi_tao) khi database chưa có người dùng nào.
- Nếu là db.sqlite3 (database nghiệp vụ): chỉ cảnh báo, không tự thay đổi gì.

Tắt phần tự động bằng --khong-tu-dong.
"""
import os

from django.conf import settings
from django.contrib.staticfiles.management.commands.runserver import Command as StaticRunserver
from django.core.management import call_command
from django.db import DEFAULT_DB_ALIAS, connections
from django.db.migrations.executor import MigrationExecutor

from core.db_an_toan import la_db_nghiep_vu


class Command(StaticRunserver):
    def add_arguments(self, parser):
        super().add_arguments(parser)
        parser.add_argument(
            "--khong-tu-dong", action="store_true",
            help="Không tự migrate / tự dựng tài khoản demo trước khi chạy server.",
        )

    def handle(self, *args, **options):
        if os.environ.get("RUN_MAIN") != "true":
            self._chuan_bi_database(tu_dong=not options["khong_tu_dong"])
        return super().handle(*args, **options)

    def _chuan_bi_database(self, *, tu_dong: bool):
        ten_db = settings.DATABASES[DEFAULT_DB_ALIAS]["NAME"]
        if la_db_nghiep_vu(ten_db):
            self.stdout.write(self.style.WARNING(
                f"Database: {ten_db}\n"
                "  >>> ĐANG DÙNG DATABASE NGHIỆP VỤ. Không tự migrate, không tự tạo dữ liệu. <<<"
            ))
            return
        self.stdout.write(self.style.SUCCESS(f"Database: {ten_db} (phát triển)"))
        if not tu_dong:
            return

        connection = connections[DEFAULT_DB_ALIAS]
        executor = MigrationExecutor(connection)
        con_thieu = executor.migration_plan(executor.loader.graph.leaf_nodes())
        if con_thieu:
            self.stdout.write(f"Đang tạo/cập nhật bảng ({len(con_thieu)} migration)...")
            call_command("migrate", interactive=False, verbosity=0, stdout=self.stdout)

        from accounts.models import nguoi_dung
        if not nguoi_dung.objects.exists():
            self.stdout.write("Database còn trống, đang tạo tài khoản demo...")
            call_command("demo_khoi_tao", stdout=self.stdout)
