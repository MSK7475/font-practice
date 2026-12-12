#!/usr/bin/env python3
"""서체 연습 로컬 서버 실행기.

파일을 직접 열지 말고 이 스크립트로 띄우세요. 웹폰트·localStorage·캔버스 픽셀 읽기가
http 주소에서만 정상 동작합니다.

    python3 serve.py            # 기본 8123 포트
    python3 serve.py 9000       # 포트 지정
"""
import http.server
import os
import socket
import socketserver
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8123
os.chdir(os.path.dirname(os.path.abspath(__file__)))


def lan_ip() -> str:
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("8.8.8.8", 80))
        return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        s.close()


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, fmt, *args):
        pass  # 요청 로그는 조용히


socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(("0.0.0.0", PORT), Handler) as httpd:
    print("서체 연습 · Font Practice", flush=True)
    print(f"  PC    : http://localhost:{PORT}/", flush=True)
    print(f"  아이폰: http://{lan_ip()}:{PORT}/   (같은 와이파이에서)", flush=True)
    print("  Ctrl+C 로 종료")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n종료")
