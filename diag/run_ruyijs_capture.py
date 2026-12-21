# -*- coding: utf-8 -*-
"""在 ruyijs 里执行字段采集脚本,输出 JSON。

用法:
  python diag/run_ruyijs_capture.py
  python diag/run_ruyijs_capture.py --proxy http://127.0.0.1:10808
  python diag/run_ruyijs_capture.py --output diag/fields_ruyijs.json

输出的 JSON 和真 Firefox 控制台跑同一份 capture_fields.js 的输出,
用 diff_fields.py 对比差异。
"""
import argparse
import json
import os
import sys
from pathlib import Path
from time import monotonic

# 支持从仓库源码或 pip 安装两种方式加载 ruyijs
ROOT = Path(__file__).resolve().parents[1]
if (ROOT / "dist" / "js.exe").is_file() or os.environ.get("RUYIJS_SHELL"):
    sys.path.insert(0, str(ROOT / "python"))
sys.dont_write_bytecode = True

from ruyijs import Context, JSError  # noqa: E402

# 加载采集脚本
JS_PATH = Path(__file__).with_name("capture_fields.js")
JS_CODE = JS_PATH.read_text("utf-8")

# 模拟环境:和 standalone 注册脚本一致的配置
ENVIRONMENT = {
    "screen": {"width": 1920, "height": 1080, "availWidth": 1920, "availHeight": 1040},
    "viewport": {"width": 1536, "height": 792},
    "locale": {"timezone": "America/New_York", "osLocale": "en-US"},
}
# 目标页面:用 GitHub signup 页(我们的实际目标)
TARGET = "https://github.com/signup"


def main(argv=None):
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--proxy", default="", help="代理, 如 http://127.0.0.1:10808; 不传则直连")
    ap.add_argument("--url", default=TARGET, help="目标页面(默认 GitHub signup)")
    ap.add_argument("--output", type=Path, default=Path(__file__).with_name("fields_ruyijs.json"))
    ap.add_argument("--timeout", type=int, default=60, help="Context 超时秒数")
    args = ap.parse_args(argv)

    proxy = args.proxy or None
    print(f"[*] ruyijs 字段采集", flush=True)
    print(f"    proxy  = {proxy or 'direct'}", flush=True)
    print(f"    url    = {args.url}", flush=True)
    print(f"    output = {args.output}", flush=True)

    t0 = monotonic()
    result = None

    with Context(timeout=args.timeout, proxy=proxy, environment=ENVIRONMENT) as ctx:
        def run(ms=200, tasks=500):
            try:
                ctx.advance(ms, max_tasks=tasks)
            except JSError:
                pass

        def ev(src):
            try:
                return ctx.eval(src)
            except JSError as e:
                return f"JSERR:{e.name}:{str(e.message)[:100]}"

        # 先 navigate 到目标页面,让 document/DOM 环境就位
        # (不需要页面加载成功,只需要 Context 建立好 window/document/navigator)
        print(f"[*] navigate → {args.url}", flush=True)
        ctx.navigate(args.url)
        # 推进引擎,让页面基本就绪(DOM 至少有 body)
        for _ in range(30):
            run(300)
            body = ev("document.body && document.body.tagName")
            if body == "BODY":
                break

        elapsed_nav = round(monotonic() - t0, 1)
        print(f"[*] 页面就绪 ({elapsed_nav}s), 开始采集字段...", flush=True)

        # 执行采集脚本
        result = ev(JS_CODE)

    elapsed = round(monotonic() - t0, 1)

    if not isinstance(result, dict):
        print(f"[!] 采集失败: {str(result)[:200]}", flush=True)
        return 1

    count = result.get("__fieldCount", 0)
    print(f"[*] 采集完成: {count} 个字段, 耗时 {elapsed}s", flush=True)

    # 写入 JSON (ruyijs 的 UNDEFINED 对象需要特殊处理)
    def _json_default(obj):
        # ruyijs._values.UNDEFINED 和其它非标准类型统一转字符串
        return str(obj)

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(result, ensure_ascii=False, indent=2, default=_json_default), "utf-8")
    print(f"[*] 已输出 → {args.output}", flush=True)

    # 给用户的下一步提示
    print(f"\n{'='*60}")
    print(f"ruyijs 侧采集完成 ({count} 字段)。")
    print(f"")
    print(f"下一步: 在真 Firefox 里跑同一份脚本:")
    print(f"  1. 打开 Firefox, 进入 {args.url}")
    print(f"  2. F12 → Console")
    print(f"  3. 粘贴 {JS_PATH.name} 的全部内容, 回车")
    print(f"  4. 右键返回的对象 → Copy Object")
    print(f"  5. 粘贴到文件 diag/fields_firefox.json")
    print(f"  6. 运行: python diag/diff_fields.py")
    return 0


if __name__ == "__main__":
    sys.exit(main())
