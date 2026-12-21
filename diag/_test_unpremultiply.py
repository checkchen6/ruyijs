# -*- coding: utf-8 -*-
"""验证 unpremultiply 舍入差异。"""
from ruyijs import Context
import json

JS = r"""
(function(){
    var c = document.createElement("canvas"); c.width=2; c.height=2;
    var x = c.getContext("2d");
    x.fillStyle = "rgba(128,0,255,0.5)"; x.fillRect(0,0,2,2);
    var d = x.getImageData(0,0,1,1).data;
    return {r: d[0], g: d[1], b: d[2], a: d[3]};
})()
"""

with Context(timeout=10) as ctx:
    ctx.load_page("https://test/", "<html><body></body></html>")
    result = ctx.eval(JS)
    print("ruyijs getImageData RGBA:", json.dumps(result))
    # 预期真 Firefox: {r:127, g:0, b:255, a:128}
    # ruyijs 当前:     {r:128, g:0, b:255, a:128}
    #
    # premultiply(128, 0.5) 存储 R = round(128*128/255) = round(64.251) = 64
    # unpremultiply(64, 128):
    #   ruyijs:  reciprocal=0xFF00FF/128=130815; (64*130815+32768)>>16 = 128
    #   Firefox: (64*255+64)/128 = 16384/128 = 128  ... 也是128?
    #
    # 但实际 premultiply 可能不是 round(c*a/255) 而是 trunc:
    #   trunc(128*128/255) = trunc(64.251) = 64 → 还是 64
    #
    # 再看 alpha=128 时 128 的 premultiply:
    #   round(128 * 128 / 255) = 64.25 → 64
    #   但 Skia premultiply 用 (c*a+127)/255:
    #   (128*128+127)/255 = 16511/255 = 64.74... → trunc → 64
    #
    # 还差 1... 让我查不同 alpha 和不同 channel 的组合

JS2 = r"""
(function(){
    var tests = [];
    var pairs = [[128,128],[200,128],[255,128],[100,100],[77,200],[1,1],[254,254]];
    for (var i = 0; i < pairs.length; i++) {
        var val = pairs[i][0], alpha = pairs[i][1] / 255.0;
        var c = document.createElement("canvas"); c.width=1; c.height=1;
        var x = c.getContext("2d");
        x.clearRect(0,0,1,1);
        x.fillStyle = "rgba(" + val + ",0,0," + alpha + ")";
        x.fillRect(0,0,1,1);
        var d = x.getImageData(0,0,1,1).data;
        tests.push({input_val: val, input_alpha: pairs[i][1], out_r: d[0], out_a: d[3]});
    }
    return tests;
})()
"""

with Context(timeout=10) as ctx:
    ctx.load_page("https://test/", "<html><body></body></html>")
    results = ctx.eval(JS2)
    print("\n各种 (value, alpha) 组合的 unpremultiply 结果:")
    for r in results:
        print(f"  rgba({r['input_val']},0,0,{r['input_alpha']}/255) → R={r['out_r']} A={r['out_a']}")
