# -*- coding: utf-8 -*-
"""对比 ruyijs 和真 Firefox 的字段采集结果,找出差异。

用法:
  python diag/diff_fields.py
  python diag/diff_fields.py --ruyijs diag/fields_ruyijs.json --firefox diag/fields_firefox.json

输出:
  - 差异字段列表(按严重程度排序)
  - 新增/缺失字段
  - 值相同的字段统计
"""
import argparse
import json
import sys
from pathlib import Path


def classify_severity(key, rv, fv):
    """根据字段类型判定差异严重程度。"""
    # Canvas/WebGL/Audio 是核心指纹区, 差异最致命
    if any(k in key for k in ("canvas.", "webgl.", "Audio", "audio")):
        return "CRITICAL"
    # CSS 计算值是 0.4.5 修复重点, 新差异说明检测升级
    if any(k in key for k in ("css.", "matchMedia", "getComputedStyle")):
        return "HIGH"
    # Navigator/Screen/Window 基础属性, 差异容易暴露
    if any(k in key for k in ("navigator.", "screen.", "window.")):
        return "HIGH"
    # Math 精度: SpiderMonkey 和 Firefox 应该完全一致, 有差异说明引擎层问题
    if "Math." in key:
        return "HIGH"
    # 原型链/toString 检测: 差异直接判 bot
    if any(k in key for k in ("toString", "__proto__", "Reflect.ownKeys", "Object.keys")):
        return "CRITICAL"
    # 其余
    return "MEDIUM"


def main(argv=None):
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    base = Path(__file__).parent
    ap.add_argument("--ruyijs", type=Path, default=base / "fields_ruyijs.json")
    ap.add_argument("--firefox", type=Path, default=base / "fields_firefox.json")
    ap.add_argument("--output", type=Path, default=base / "diff_report.md")
    args = ap.parse_args(argv)

    if not args.ruyijs.exists():
        print(f"[!] ruyijs 采集文件不存在: {args.ruyijs}")
        print(f"    先运行: python diag/run_ruyijs_capture.py")
        return 1
    if not args.firefox.exists():
        print(f"[!] Firefox 采集文件不存在: {args.firefox}")
        print(f"    在真 Firefox 控制台粘贴 capture_fields.js, 保存结果到 {args.firefox}")
        return 1

    r = json.loads(args.ruyijs.read_text("utf-8"))
    f = json.loads(args.firefox.read_text("utf-8"))

    # 排除元数据字段
    meta_keys = {"__fieldCount", "__timestamp", "__userAgent"}
    rkeys = set(r.keys()) - meta_keys
    fkeys = set(f.keys()) - meta_keys

    only_ruyijs = sorted(rkeys - fkeys)
    only_firefox = sorted(fkeys - rkeys)
    common = sorted(rkeys & fkeys)

    diffs = []
    same = []
    errors = []

    for k in common:
        rv, fv = str(r[k]), str(f[k])
        if rv.startswith("ERROR:") or fv.startswith("ERROR:"):
            errors.append((k, rv, fv))
        elif rv == fv:
            same.append(k)
        else:
            sev = classify_severity(k, rv, fv)
            diffs.append((sev, k, rv, fv))

    # 按严重程度排序: CRITICAL > HIGH > MEDIUM
    sev_order = {"CRITICAL": 0, "HIGH": 1, "MEDIUM": 2}
    diffs.sort(key=lambda x: (sev_order.get(x[0], 9), x[1]))

    # 输出到终端
    print(f"\n{'='*70}")
    print(f"DataDome 字段对比报告")
    print(f"{'='*70}")
    print(f"ruyijs:  {args.ruyijs} ({r.get('__userAgent', '?')[:50]})")
    print(f"Firefox: {args.firefox} ({f.get('__userAgent', '?')[:50]})")
    print(f"")
    print(f"共 {len(common)} 个共有字段:")
    print(f"  ✅ 值相同: {len(same)}")
    print(f"  ❌ 值不同: {len(diffs)}")
    print(f"  ⚠️  有错误: {len(errors)}")
    if only_ruyijs:
        print(f"  ➕ 仅 ruyijs 有: {len(only_ruyijs)}")
    if only_firefox:
        print(f"  ➖ 仅 Firefox 有: {len(only_firefox)}")

    if diffs:
        print(f"\n{'─'*70}")
        print(f"❌ 差异字段（按严重程度排序，共 {len(diffs)} 个）")
        print(f"{'─'*70}")
        for sev, k, rv, fv in diffs:
            tag = {"CRITICAL": "🔴", "HIGH": "🟠", "MEDIUM": "🟡"}.get(sev, "⚪")
            print(f"\n{tag} [{sev}] {k}")
            print(f"   ruyijs:  {rv[:120]}")
            print(f"   Firefox: {fv[:120]}")

    if errors:
        print(f"\n{'─'*70}")
        print(f"⚠️  有错误的字段（{len(errors)} 个）")
        print(f"{'─'*70}")
        for k, rv, fv in errors:
            print(f"  {k}")
            print(f"    ruyijs:  {rv[:100]}")
            print(f"    Firefox: {fv[:100]}")

    # 写 Markdown 报告
    lines = [
        "# DataDome 字段对比报告\n",
        f"| 维度 | 数量 |",
        f"|---|---|",
        f"| 共有字段 | {len(common)} |",
        f"| ✅ 值相同 | {len(same)} |",
        f"| ❌ 值不同 | {len(diffs)} |",
        f"| ⚠️ 有错误 | {len(errors)} |",
        f"| 仅 ruyijs | {len(only_ruyijs)} |",
        f"| 仅 Firefox | {len(only_firefox)} |",
        "",
        "## 差异字段\n",
        "| 严重程度 | 字段 | ruyijs | Firefox |",
        "|---|---|---|---|",
    ]
    for sev, k, rv, fv in diffs:
        lines.append(f"| {sev} | `{k}` | `{rv[:60]}` | `{fv[:60]}` |")

    if errors:
        lines += ["", "## 有错误的字段\n",
                   "| 字段 | ruyijs | Firefox |", "|---|---|---|"]
        for k, rv, fv in errors:
            lines.append(f"| `{k}` | `{rv[:60]}` | `{fv[:60]}` |")

    args.output.write_text("\n".join(lines), "utf-8")
    print(f"\n报告已输出 → {args.output}")

    # 二开建议
    if diffs:
        print(f"\n{'='*70}")
        print(f"二开优先级建议(从 CRITICAL 开始修):")
        crit = [d for d in diffs if d[0] == "CRITICAL"]
        high = [d for d in diffs if d[0] == "HIGH"]
        if crit:
            print(f"  🔴 CRITICAL ({len(crit)} 个): {', '.join(d[1] for d in crit[:5])}")
        if high:
            print(f"  🟠 HIGH ({len(high)} 个): {', '.join(d[1] for d in high[:5])}")
        print(f"  → 在 ff-ruyijs/src/ 里找到对应模块, 修改后重新编译 js.exe")

    return 0


if __name__ == "__main__":
    sys.exit(main())
