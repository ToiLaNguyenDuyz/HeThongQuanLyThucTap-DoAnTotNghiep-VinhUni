#!/usr/bin/env python
"""Django's command-line utility for administrative tasks."""
import os
import secrets
import sys
from pathlib import Path


def tao_env_neu_chua_co():
    """Máy vừa tải code về chưa có .env: tạo từ .env.example với SECRET_KEY ngẫu nhiên.

    Chỉ chạy khi .env CHƯA tồn tại; không bao giờ sửa hoặc ghi đè .env đã có.
    """
    goc = Path(__file__).resolve().parent
    env, mau = goc / '.env', goc / '.env.example'
    if env.exists() or not mau.is_file():
        return
    dong = []
    for line in mau.read_text(encoding='utf-8').splitlines():
        if line.startswith('SECRET_KEY='):
            line = f'SECRET_KEY={secrets.token_urlsafe(50)}'
        dong.append(line)
    env.write_text('\n'.join(dong) + '\n', encoding='utf-8')
    print('Đã tạo file .env cho máy này từ .env.example (database phát triển: dev.sqlite3).')


def main():
    """Run administrative tasks."""
    tao_env_neu_chua_co()
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
    try:
        from django.core.management import execute_from_command_line
    except ImportError as exc:
        raise ImportError(
            "Couldn't import Django. Are you sure it's installed and "
            "available on your PYTHONPATH environment variable? Did you "
            "forget to activate a virtual environment?"
        ) from exc
    execute_from_command_line(sys.argv)


if __name__ == '__main__':
    main()
