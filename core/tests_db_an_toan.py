"""Kiểm thử chốt bảo vệ database nghiệp vụ và runserver tự chuẩn bị database dev."""
import os
import shutil
import sqlite3
import tempfile
from io import StringIO
from pathlib import Path
from unittest import mock

from django.core.management import call_command, get_commands
from django.core.management.base import CommandError
from django.test import SimpleTestCase, TestCase

from core.db_an_toan import BIEN_MO_KHOA, kiem_tra_lenh_ghi, la_db_nghiep_vu


class ChotBaoVeDbNghiepVuTestCase(SimpleTestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.tmp, ignore_errors=True)

    def test_nhan_dien_db_nghiep_vu(self):
        self.assertTrue(la_db_nghiep_vu("C:/x/db.sqlite3"))
        self.assertTrue(la_db_nghiep_vu(Path("DB.SQLITE3")))
        self.assertFalse(la_db_nghiep_vu("C:/x/dev.sqlite3"))
        self.assertFalse(la_db_nghiep_vu(":memory:"))

    def test_db_phat_trien_khong_bi_chan(self):
        self.assertIsNone(kiem_tra_lenh_ghi("migrate", self.tmp / "dev.sqlite3"))

    def test_db_nghiep_vu_bi_chan_khi_chua_mo_khoa(self):
        with mock.patch.dict(os.environ, {BIEN_MO_KHOA: ""}):
            with self.assertRaisesMessage(CommandError, "Từ chối chạy 'migrate'"):
                kiem_tra_lenh_ghi("migrate", self.tmp / "db.sqlite3")

    def test_mo_khoa_thi_sao_luu_truoc(self):
        db = self.tmp / "db.sqlite3"
        con = sqlite3.connect(db)
        con.execute("create table t(x)")
        con.execute("insert into t values (42)")
        con.commit()
        con.close()
        backup_dir = self.tmp / "backups"
        with mock.patch.dict(os.environ, {BIEN_MO_KHOA: "1"}):
            dich = kiem_tra_lenh_ghi("migrate", db, thu_muc_sao_luu=backup_dir)
        self.assertTrue(dich.is_file())
        self.assertEqual(dich.parent, backup_dir)
        con = sqlite3.connect(dich)
        self.assertEqual(con.execute("select x from t").fetchone()[0], 42)
        con.close()

    def test_cac_lenh_ghi_dung_ban_co_chot_cua_core(self):
        lenh = get_commands()
        for ten in ("migrate", "flush", "loaddata", "runserver", "seed_data", "demo_khoi_tao"):
            self.assertEqual(lenh[ten], "core", ten)

    def test_lenh_migrate_tu_choi_tren_db_nghiep_vu(self):
        fake = {"NAME": str(self.tmp / "db.sqlite3")}
        with mock.patch.dict(os.environ, {BIEN_MO_KHOA: ""}), \
                mock.patch("core.management.commands.migrate.connections") as conns:
            conns.__getitem__.return_value.settings_dict = fake
            with self.assertRaisesMessage(CommandError, "database nghiệp vụ"):
                call_command("migrate", stdout=StringIO())

    def test_demo_khoi_tao_tu_choi_tren_db_nghiep_vu(self):
        with mock.patch("core.management.commands.demo_khoi_tao.settings") as s:
            s.DATABASES = {"default": {"NAME": str(self.tmp / "db.sqlite3")}}
            with self.assertRaisesMessage(CommandError, "db.sqlite3"):
                call_command("demo_khoi_tao", stdout=StringIO())


class RunserverTuChuanBiDatabaseTestCase(TestCase):
    def _chay(self, **kw):
        from core.management.commands.runserver import Command
        out = StringIO()
        cmd = Command(stdout=out)
        cmd._chuan_bi_database(**kw)
        return out.getvalue()

    def test_db_trong_thi_tu_tao_tai_khoan_demo(self):
        from accounts.models import nguoi_dung
        self.assertFalse(nguoi_dung.objects.exists())
        out = self._chay(tu_dong=True)
        self.assertIn("phát triển", out)
        self.assertTrue(nguoi_dung.objects.filter(ma_dinh_danh_cong="CB_TK01").exists())
        self.assertEqual(nguoi_dung.objects.count(), 7)
        # Lần chạy sau không tạo lặp.
        self._chay(tu_dong=True)
        self.assertEqual(nguoi_dung.objects.count(), 7)

    def test_khong_tu_dong_thi_khong_tao(self):
        from accounts.models import nguoi_dung
        self._chay(tu_dong=False)
        self.assertFalse(nguoi_dung.objects.exists())

    def test_db_nghiep_vu_chi_canh_bao(self):
        from accounts.models import nguoi_dung
        with mock.patch("core.management.commands.runserver.settings") as s:
            s.DATABASES = {"default": {"NAME": "C:/x/db.sqlite3"}}
            out = self._chay(tu_dong=True)
        self.assertIn("ĐANG DÙNG DATABASE NGHIỆP VỤ", out)
        self.assertFalse(nguoi_dung.objects.exists())
