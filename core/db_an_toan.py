"""
Bảo vệ database nghiệp vụ (db.sqlite3) khỏi các lệnh ghi hàng loạt.

- Mặc định dự án dùng dev.sqlite3 (xem config/settings.py); db.sqlite3 chỉ được mở khi
  đặt rõ DATABASE_NAME=db.sqlite3.
- Các lệnh migrate, flush, loaddata, seed_data bị từ chối trên db.sqlite3, trừ khi đặt
  biến môi trường CHO_PHEP_GHI_DB_NGHIEP_VU=1 trong cùng terminal. Khi được phép, file
  database được sao lưu vào local_backups/ trước khi lệnh chạy.
"""
import os
import sqlite3
from datetime import datetime
from pathlib import Path

from django.conf import settings
from django.core.management.base import CommandError

TEN_DB_NGHIEP_VU = "db.sqlite3"
BIEN_MO_KHOA = "CHO_PHEP_GHI_DB_NGHIEP_VU"


def la_db_nghiep_vu(ten_db) -> bool:
    return Path(str(ten_db)).name.lower() == TEN_DB_NGHIEP_VU


def sao_luu_sqlite(nguon: Path, thu_muc: Path, nhan: str) -> Path:
    """Sao lưu nhất quán bằng SQLite backup API (an toàn cả khi server đang mở file)."""
    thu_muc.mkdir(parents=True, exist_ok=True)
    dich = thu_muc / f"{nguon.stem}_truoc_{nhan}_{datetime.now():%Y%m%d_%H%M%S}.sqlite3"
    src = sqlite3.connect(f"file:{nguon}?mode=ro", uri=True)
    dst = sqlite3.connect(dich)
    try:
        src.backup(dst)
    finally:
        dst.close()
        src.close()
    return dich


def kiem_tra_lenh_ghi(ten_lenh: str, ten_db, *, stdout=None, thu_muc_sao_luu: Path | None = None):
    """Từ chối lệnh ghi hàng loạt trên db.sqlite3; nếu đã mở khóa thì sao lưu trước."""
    if not la_db_nghiep_vu(ten_db):
        return None
    if os.environ.get(BIEN_MO_KHOA, "").strip() != "1":
        raise CommandError(
            f"Từ chối chạy '{ten_lenh}': database đang là {ten_db} (database nghiệp vụ).\n"
            f"Nếu thật sự cần (ví dụ áp migration mới cho dữ liệu thật), chạy trong cùng terminal:\n"
            f'    $env:{BIEN_MO_KHOA}="1"\n'
            f"Hệ thống sẽ tự sao lưu database vào local_backups/ trước khi chạy."
        )
    nguon = Path(str(ten_db))
    if not nguon.is_file():
        return None
    dich = sao_luu_sqlite(nguon, thu_muc_sao_luu or Path(settings.BASE_DIR) / "local_backups", ten_lenh)
    if stdout is not None:
        stdout.write(f"Đã sao lưu {nguon.name} vào {dich}")
    return dich
