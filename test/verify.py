#!/usr/bin/env python3
"""서체 연습 프로토타입 브라우저 검증 스크립트.

로컬 서버를 띄우고 Chromium(Playwright)으로 실제 렌더링·그리기·채점·저장을 확인한다.
실행:  LD_LIBRARY_PATH=/workspace/.local/chromedeps/usr/lib/x86_64-linux-gnu \
       python3 projects/font-practice/test/verify.py
"""
import http.server
import json
import os
import socketserver
import sys
import threading
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "screenshots"
PORT = 8123


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(ROOT), **kw)

    def log_message(self, fmt, *args):
        pass


def serve():
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), Handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def draw_path(page, points, canvas_sel="#inkCanvas"):
    box = page.locator(canvas_sel).bounding_box()
    def to_screen(p):
        return (box["x"] + p[0] * box["width"], box["y"] + p[1] * box["height"])
    x, y = to_screen(points[0])
    page.mouse.move(x, y)
    page.mouse.down()
    for p in points[1:]:
        page.mouse.move(*to_screen(p), steps=12)
    page.mouse.up()


def ink_pixels(page):
    return page.evaluate("""() => {
        const c = document.querySelector('#inkCanvas');
        const ctx = c.getContext('2d');
        const d = ctx.getImageData(0, 0, c.width, c.height).data;
        let n = 0;
        for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++;
        return n;
    }""")


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    httpd = serve()
    results = {}
    errors = []
    page_errors = []
    failed_requests = []

    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--no-sandbox", "--disable-dev-shm-usage"], env={**os.environ})
        ctx = browser.new_context(viewport={"width": 1280, "height": 960}, device_scale_factor=1,
                                  locale="ko-KR")
        page = ctx.new_page()
        page.on("console", lambda m: errors.append(f"[{m.type}] {m.text}") if m.type == "error" else None)
        page.on("pageerror", lambda e: page_errors.append(str(e)))
        page.on("requestfailed", lambda r: failed_requests.append(f"{r.url} :: {r.failure}"))

        page.goto(f"http://127.0.0.1:{PORT}/index.html", wait_until="networkidle")
        page.wait_for_timeout(1500)  # 웹폰트 로딩 대기

        # 1) 기본 렌더링 상태
        results["title"] = page.title()
        results["item1"] = page.text_content("#itemText")
        results["font_chips"] = page.locator(".chip").count()
        results["font_chips_missing"] = page.locator(".chip.missing").count()
        results["canvas"] = page.evaluate("""() => {
            const g = document.querySelector('#guideCanvas');
            const i = document.querySelector('#inkCanvas');
            const ctx = g.getContext('2d');
            const d = ctx.getImageData(0, 0, g.width, g.height).data;
            let ink = 0;
            for (let k = 3; k < d.length; k += 4) if (d[k] > 60) ink++;
            return {w: g.width, h: g.height, drawnPx: ink,
                    cssW: i.getBoundingClientRect().width};
        }""")
        results["fonts_loaded"] = page.evaluate("""() => {
            const s = window.__fontPractice.state;
            return s.fontOk;
        }""")

        page.screenshot(path=str(OUT / "01-desktop-empty.png"), full_page=True)

        # 2) 실제 그리기: ㄱ 모양을 가이드 박스에 맞춰 따라 긋기
        ink = page.evaluate("""() => {
            const c = window.__fontPractice.cells[0];
            const cv = document.querySelector('#inkCanvas');
            return {box: c.ink, w: cv.width, h: cv.height};
        }""")
        bx, by, bw, bh = ink["box"]["x"], ink["box"]["y"], ink["box"]["w"], ink["box"]["h"]
        W, H = ink["w"], ink["h"]
        norm = lambda x, y: (x / W, y / H)
        # ㄱ: 위 가로획 → 오른쪽 세로획
        p1 = norm(bx + bw * 0.02, by + bh * 0.12)
        p2 = norm(bx + bw * 0.98, by + bh * 0.12)
        p3 = norm(bx + bw * 0.95, by + bh * 0.96)
        draw_path(page, [p1, p2, p3])
        page.wait_for_timeout(250)

        results["ink_after_draw"] = ink_pixels(page)

        # 3) 채점
        page.click("#gradeBtn")
        page.wait_for_timeout(500)
        results["score"] = page.text_content("#scoreNum")
        results["verdict"] = page.text_content("#verdictTitle")
        results["metrics"] = {
            "recall": page.text_content("#valRecall"),
            "precision": page.text_content("#valPrecision"),
            "center": page.text_content("#valCenter"),
        }
        results["result_visible"] = page.is_visible("#resultCard")
        results["compare_legend"] = page.is_visible("#legend")
        results["history_count"] = page.locator("#historyList li").count()
        results["stats"] = {
            "attempts": page.text_content("#statAttempts"),
            "avg": page.text_content("#statAvg"),
            "best": page.text_content("#statBest"),
            "today": page.text_content("#statToday"),
        }
        page.screenshot(path=str(OUT / "02-desktop-graded.png"), full_page=True)

        # 4) 실행 취소 / 지우기
        page.click("#undoBtn")
        page.wait_for_timeout(200)
        results["ink_after_undo"] = ink_pixels(page)
        page.click("#clearBtn")
        page.wait_for_timeout(200)
        results["ink_after_clear"] = ink_pixels(page)

        # 5) 획순 힌트 (자모 ㄹ — 3획)
        page.evaluate("() => window.__fontPractice.setItem(5)")
        page.wait_for_timeout(300)
        page.click("#hintBtn")
        page.wait_for_timeout(400)
        results["hint_panel"] = page.is_visible("#strokePanel")
        results["hint_steps"] = page.locator(".stroke-step").count()
        results["hint_note"] = page.text_content("#strokeHintText")
        page.screenshot(path=str(OUT / "03-desktop-hint.png"), full_page=True)

        # 6) 단어 모드 + 서체 변경 + 가이드라인 변경
        page.click("#hintBtn")  # 힌트 끄기
        page.click('#modeSeg button[data-mode="word"]')
        page.wait_for_timeout(400)
        results["word_text"] = page.text_content("#itemText")
        results["word_canvas"] = page.evaluate("() => ({w: window.__fontPractice.size.W, h: window.__fontPractice.size.H})")
        for fid in ["nanumgothic", "pretendard", "nanumpen"]:
            page.click(f'.chip[data-font="{fid}"]')
            page.wait_for_timeout(700)
            results[f"font_{fid}_selected"] = page.get_attribute(f'.chip[data-font="{fid}"]', "aria-checked")
        page.click('.chip[data-font="d2coding"]')
        page.click('#gridSeg button[data-grid="grid"]')
        page.wait_for_timeout(300)
        results["grid_active"] = page.text_content('#gridSeg button[data-grid="grid"]')
        page.screenshot(path=str(OUT / "04-desktop-word.png"), full_page=True)

        # 6-2) 문장 모드 (3x3 원고지)
        page.click('#modeSeg button[data-mode="sentence"]')
        page.wait_for_timeout(500)
        results["sentence_text"] = page.text_content("#itemText")
        results["sentence_canvas"] = page.evaluate("() => ({w: window.__fontPractice.size.W, h: window.__fontPractice.size.H, cells: window.__fontPractice.cells.length})")
        results["sentence_hint_note"] = page.evaluate("() => { document.querySelector('#hintBtn').click(); return document.querySelector('#strokeHintText').textContent; }")
        page.click("#hintBtn")

        # 7) 저장 유지 확인
        page.reload(wait_until="networkidle")
        page.wait_for_timeout(1200)
        results["after_reload_attempts"] = page.text_content("#statAttempts")
        results["after_reload_history"] = page.locator("#historyList li").count()
        results["after_reload_font"] = page.evaluate("() => window.__fontPractice.state.fontId")

        # 7-2) 지우개 / 기록 지우기
        page.click('#modeSeg button[data-mode="jamo"]')
        page.wait_for_timeout(300)
        page.evaluate("() => window.__fontPractice.setItem(0)")
        page.wait_for_timeout(300)
        ink2 = page.evaluate("""() => {
            const c = window.__fontPractice.cells[0];
            const cv = document.querySelector('#inkCanvas');
            return {box: c.ink, w: cv.width, h: cv.height};
        }""")
        b2 = ink2["box"]
        n2 = lambda x, y: (x / ink2["w"], y / ink2["h"])
        draw_path(page, [
            n2(b2["x"] + b2["w"] * 0.02, b2["y"] + b2["h"] * 0.12),
            n2(b2["x"] + b2["w"] * 0.98, b2["y"] + b2["h"] * 0.12),
        ])
        before_erase = ink_pixels(page)
        page.click("#eraserBtn")
        draw_path(page, [
            n2(b2["x"] + b2["w"] * 0.02, b2["y"] + b2["h"] * 0.12),
            n2(b2["x"] + b2["w"] * 0.98, b2["y"] + b2["h"] * 0.12),
        ])
        page.wait_for_timeout(200)
        results["eraser_before"] = before_erase
        results["eraser_after"] = ink_pixels(page)
        page.click("#penBtn")

        page.on("dialog", lambda d: d.accept())
        page.click("#resetBtn")
        page.wait_for_timeout(300)
        results["after_reset_attempts"] = page.text_content("#statAttempts")
        results["after_reset_history"] = page.locator("#historyList li").count()

        # 8) 아이폰 크기/터치 화면
        iphone = p.devices["iPhone 15"]
        mctx = browser.new_context(**iphone, locale="ko-KR")
        mpage = mctx.new_page()
        mpage.on("pageerror", lambda e: page_errors.append("mobile: " + str(e)))
        mpage.goto(f"http://127.0.0.1:{PORT}/index.html", wait_until="networkidle")
        mpage.wait_for_timeout(1500)
        mpage.evaluate("() => window.__fontPractice.setItem(0)")
        mpage.wait_for_timeout(300)
        results["mobile_canvas_css_width"] = mpage.evaluate(
            "() => document.querySelector('#inkCanvas').getBoundingClientRect().width")
        results["mobile_horizontal_overflow"] = mpage.evaluate(
            "() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
        mpage.screenshot(path=str(OUT / "05-iphone.png"), full_page=True)

        # 아이폰에서 실제로 그어 보고 채점까지
        minfo = mpage.evaluate("""() => {
            const c = window.__fontPractice.cells[0];
            const cv = document.querySelector('#inkCanvas');
            return {box: c.ink, w: cv.width, h: cv.height};
        }""")
        mb = minfo["box"]
        mdraw = [ (minfo["w"], minfo["h"]) ]
        mn = lambda x, y: (x / minfo["w"], y / minfo["h"])
        draw_path(mpage, [
            mn(mb["x"] + mb["w"] * 0.02, mb["y"] + mb["h"] * 0.12),
            mn(mb["x"] + mb["w"] * 0.98, mb["y"] + mb["h"] * 0.12),
            mn(mb["x"] + mb["w"] * 0.95, mb["y"] + mb["h"] * 0.96),
        ])
        mpage.wait_for_timeout(200)
        mpage.click("#gradeBtn")
        mpage.wait_for_timeout(600)
        results["mobile_score"] = mpage.text_content("#scoreNum")
        mpage.screenshot(path=str(OUT / "06-iphone-graded.png"), full_page=True)

        browser.close()

    httpd.shutdown()

    report = {
        "results": results,
        "console_errors": errors,
        "page_errors": page_errors,
        "failed_requests": [f for f in failed_requests if "favicon" not in f],
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))
    ok = not errors and not page_errors and int(results.get("ink_after_draw") or 0) > 500
    print("\nRESULT:", "PASS" if ok else "CHECK", file=sys.stderr)


if __name__ == "__main__":
    main()
