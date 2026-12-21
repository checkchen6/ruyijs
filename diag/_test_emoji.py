# -*- coding: utf-8 -*-
from ruyijs import Context
import json

JS = """
(function(){
    var c = document.createElement("canvas"); c.width=30; c.height=30;
    var x = c.getContext("2d");

    // 1. 默认 serif 渲染 emoji
    x.font = "20px serif";
    x.fillText("\\uD83D\\uDE03", 0, 25);
    var serifSize = c.toDataURL().length;

    // 2. 指定 Segoe UI Emoji 渲染
    x.clearRect(0,0,30,30);
    x.font = "20px 'Segoe UI Emoji'";
    x.fillText("\\uD83D\\uDE03", 0, 25);
    var segoeSize = c.toDataURL().length;

    // 3. 字体可用性检测
    x.font = "20px monospace";
    var monoW = x.measureText("W").width;
    x.font = "20px 'Segoe UI Emoji', monospace";
    var segoeW = x.measureText("W").width;

    // 4. emoji presentation 检测
    x.clearRect(0,0,30,30);
    x.font = "20px 'Segoe UI Emoji'";
    var metrics = x.measureText("\\uD83D\\uDE03");

    return {
        serifSize: serifSize,
        segoeSize: segoeSize,
        monoW: monoW,
        segoeW: segoeW,
        fontDifferent: monoW !== segoeW,
        emojiWidth: metrics.width,
        emojiAscent: metrics.actualBoundingBoxAscent,
        emojiDescent: metrics.actualBoundingBoxDescent
    };
})()
"""

with Context(timeout=15) as ctx:
    ctx.load_page("https://test/", "<html><body></body></html>")
    result = ctx.eval(JS)
    print(json.dumps(result, indent=2, default=str))
    print()
    print(f"serif emoji PNG size:  {result.get('serifSize')} (真 Firefox: ~1846)")
    print(f"Segoe emoji PNG size:  {result.get('segoeSize')}")
    print(f"Segoe UI Emoji loaded: {result.get('fontDifferent')}")
