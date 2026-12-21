# -*- coding: utf-8 -*-
r"""用 Playwright 驱动真 Firefox 执行字段采集脚本,输出 JSON。

用法:
  python diag/run_firefox_capture.py
  python diag/run_firefox_capture.py --headed        (有头模式,看浏览器窗口)
  python diag/run_firefox_capture.py --output diag/fields_firefox.json

依赖: pip install playwright  (已装)
浏览器: Playwright 自带的 Firefox
"""
import argparse
import json
import sys
from pathlib import Path
from time import monotonic

sys.dont_write_bytecode = True

JS_PATH = Path(__file__).with_name("capture_fields.js")
JS_CODE = JS_PATH.read_text("utf-8")
TARGET = "https://github.com/signup"


def main(argv=None):
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--url", default=TARGET, help="目标页面")
    ap.add_argument("--output", type=Path, default=Path(__file__).with_name("fields_firefox.json"))
    ap.add_argument("--headed", action="store_true", help="有头模式(显示浏览器窗口)")
    ap.add_argument("--timeout", type=int, default=30000, help="页面加载超时(ms)")
    args = ap.parse_args(argv)

    from playwright.sync_api import sync_playwright

    print(f"[*] Firefox 真浏览器字段采集", flush=True)
    print(f"    url    = {args.url}", flush=True)
    print(f"    output = {args.output}", flush=True)
    print(f"    headed = {args.headed}", flush=True)

    t0 = monotonic()

    with sync_playwright() as pw:
        # 用 Playwright 自带的 Firefox
        browser = pw.firefox.launch(
            headless=not args.headed,
            # 模拟和 ruyijs 相似的环境
            firefox_user_prefs={
                "intl.accept_languages": "en-US,en",
            },
        )
        context = browser.new_context(
            viewport={"width": 1536, "height": 792},
            screen={"width": 1920, "height": 1080},
            locale="en-US",
            timezone_id="America/New_York",
            user_agent=None,  # 用 Firefox 自己的 UA
        )
        page = context.new_page()

        print(f"[*] Firefox UA: {page.evaluate('navigator.userAgent')[:80]}", flush=True)
        print(f"[*] navigate → {args.url}", flush=True)

        try:
            page.goto(args.url, wait_until="domcontentloaded", timeout=args.timeout)
        except Exception as e:
            # 页面可能被 DataDome 403,但 DOM 已就绪,不影响采集
            print(f"[!] 页面加载: {str(e)[:100]}(继续采集)", flush=True)

        # 等 body 就绪
        try:
            page.wait_for_selector("body", timeout=5000)
        except Exception:
            pass

        elapsed_nav = round(monotonic() - t0, 1)
        print(f"[*] 页面就绪 ({elapsed_nav}s), 开始采集字段...", flush=True)

        # 执行采集脚本
        result = page.evaluate(JS_CODE)

        browser.close()

    elapsed = round(monotonic() - t0, 1)

    if not isinstance(result, dict):
        print(f"[!] 采集失败: {str(result)[:200]}", flush=True)
        return 1

    count = result.get("__fieldCount", 0)
    print(f"[*] 采集完成: {count} 个字段, 耗时 {elapsed}s", flush=True)

    # 写入 JSON
    args.output.parent.mkdir(parents=True, exist_ok=True)

    def _default(obj):
        return str(obj)

    args.output.write_text(json.dumps(result, ensure_ascii=False, indent=2, default=_default), "utf-8")
    print(f"[*] 已输出 → {args.output}", flush=True)
    print(f"\n下一步: python diag/diff_fields.py")
    return 0


if __name__ == "__main__":
    sys.exit(main())
