/**
 * DataDome 环境字段全量采集脚本。
 *
 * 用法:
 *   - ruyijs 侧: diag/run_ruyijs_capture.py 自动加载并 eval 本文件
 *   - 真 Firefox 侧: 打开 DevTools Console, 粘贴本文件全部内容并回车
 *
 * 输出: 一个 JSON 对象, 键=字段路径, 值=该 API 在当前引擎里返回的值。
 * 两边各跑一次, 然后 diff_fields.py 对比差异。
 *
 * 覆盖范围: DataDome interstitial.js 已知采集的 228+ 个字段,
 * 按 plv2 字段全表分类。0.4.5 已修复的项用 [FIXED@0.4.5] 标注。
 */
(function () {
  "use strict";
  var F = {};

  // ── 辅助 ──
  function safe(fn) { try { return fn(); } catch (e) { return "ERROR:" + e.name + ":" + (e.message || "").slice(0, 120); } }
  function set(key, fn) { F[key] = safe(fn); }
  function str(v) { if (v === undefined) return "undefined"; if (v === null) return "null"; return String(v); }

  // ══════════════════════════════════════════════════════════════
  // 1. Navigator (约 30 字段)
  // ══════════════════════════════════════════════════════════════
  set("navigator.userAgent",           function(){ return navigator.userAgent; });
  set("navigator.appVersion",          function(){ return navigator.appVersion; });
  set("navigator.platform",            function(){ return navigator.platform; });
  set("navigator.vendor",              function(){ return navigator.vendor; });
  set("navigator.product",             function(){ return navigator.product; });
  set("navigator.productSub",          function(){ return navigator.productSub; });
  set("navigator.vendorSub",           function(){ return navigator.vendorSub; });
  set("navigator.appCodeName",         function(){ return navigator.appCodeName; });
  set("navigator.appName",             function(){ return navigator.appName; });
  set("navigator.language",            function(){ return navigator.language; });
  set("navigator.languages",           function(){ return JSON.stringify(navigator.languages); });
  set("navigator.cookieEnabled",       function(){ return navigator.cookieEnabled; });
  set("navigator.doNotTrack",          function(){ return navigator.doNotTrack; });
  set("navigator.maxTouchPoints",      function(){ return navigator.maxTouchPoints; });
  set("navigator.hardwareConcurrency", function(){ return navigator.hardwareConcurrency; });
  set("navigator.deviceMemory",        function(){ return navigator.deviceMemory; });
  set("navigator.webdriver",           function(){ return navigator.webdriver; });
  set("navigator.pdfViewerEnabled",    function(){ return navigator.pdfViewerEnabled; });
  set("navigator.oscpu",               function(){ return navigator.oscpu; });
  set("navigator.buildID",             function(){ return navigator.buildID; });
  set("navigator.plugins.length",      function(){ return navigator.plugins.length; });
  set("navigator.plugins[0].name",     function(){ return navigator.plugins[0] ? navigator.plugins[0].name : "none"; });
  set("navigator.mimeTypes.length",    function(){ return navigator.mimeTypes.length; });
  set("navigator.connection.effectiveType", function(){ return (navigator.connection||{}).effectiveType; });
  set("navigator.connection.rtt",      function(){ return (navigator.connection||{}).rtt; });
  set("navigator.connection.downlink", function(){ return (navigator.connection||{}).downlink; });
  set("navigator.getBattery",          function(){ return typeof navigator.getBattery; });
  set("navigator.getGamepads",         function(){ return typeof navigator.getGamepads; });
  set("navigator.mediaDevices",        function(){ return typeof navigator.mediaDevices; });
  set("navigator.permissions",         function(){ return typeof navigator.permissions; });
  set("navigator.storage",             function(){ return typeof navigator.storage; });
  set("navigator.serviceWorker",       function(){ return typeof navigator.serviceWorker; });
  set("navigator.credentials",         function(){ return typeof navigator.credentials; });
  set("navigator.clipboard",           function(){ return typeof navigator.clipboard; });
  set("navigator.keyboard",            function(){ return typeof navigator.keyboard; });
  set("navigator.locks",               function(){ return typeof navigator.locks; });
  set("navigator.wakeLock",            function(){ return typeof navigator.wakeLock; });
  set("navigator.usb",                 function(){ return typeof navigator.usb; });
  set("navigator.hid",                 function(){ return typeof navigator.hid; });
  set("navigator.serial",              function(){ return typeof navigator.serial; });
  set("navigator.bluetooth",           function(){ return typeof navigator.bluetooth; });
  set("navigator.xr",                  function(){ return typeof navigator.xr; });
  set("navigator.gpu",                 function(){ return typeof navigator.gpu; });
  set("navigator.userAgentData",       function(){ return typeof navigator.userAgentData; });

  // ══════════════════════════════════════════════════════════════
  // 2. Screen (约 12 字段)
  // ══════════════════════════════════════════════════════════════
  set("screen.width",           function(){ return screen.width; });
  set("screen.height",          function(){ return screen.height; });
  set("screen.availWidth",      function(){ return screen.availWidth; });
  set("screen.availHeight",     function(){ return screen.availHeight; });
  set("screen.colorDepth",      function(){ return screen.colorDepth; });
  set("screen.pixelDepth",      function(){ return screen.pixelDepth; });
  set("screen.orientation.type",function(){ return (screen.orientation||{}).type; });
  set("screen.orientation.angle",function(){ return (screen.orientation||{}).angle; });
  set("screen.isExtended",      function(){ return screen.isExtended; });

  // ══════════════════════════════════════════════════════════════
  // 3. Window 尺寸与特性 (约 20 字段)
  // ══════════════════════════════════════════════════════════════
  set("window.innerWidth",       function(){ return window.innerWidth; });
  set("window.innerHeight",      function(){ return window.innerHeight; });
  set("window.outerWidth",       function(){ return window.outerWidth; });
  set("window.outerHeight",      function(){ return window.outerHeight; });
  set("window.screenX",          function(){ return window.screenX; });
  set("window.screenY",          function(){ return window.screenY; });
  set("window.devicePixelRatio", function(){ return window.devicePixelRatio; });
  set("window.speechSynthesis",  function(){ return typeof window.speechSynthesis; });
  set("window.localStorage",     function(){ return typeof window.localStorage; });
  set("window.sessionStorage",   function(){ return typeof window.sessionStorage; });
  set("window.indexedDB",        function(){ return typeof window.indexedDB; });
  set("window.caches",           function(){ return typeof window.caches; });
  // [FIXED@0.4.5] window.controllers / Components
  set("window.controllers",      function(){ return typeof window.controllers; });
  set("window.Components",       function(){ return typeof window.Components; });
  set("window.chrome",           function(){ return typeof window.chrome; });
  set("window.opera",            function(){ return typeof window.opera; });
  set("document.documentMode",   function(){ return document.documentMode; });
  set("window.SharedArrayBuffer",function(){ return typeof SharedArrayBuffer; });
  set("window.Atomics",          function(){ return typeof Atomics; });
  set("window.BigInt",           function(){ return typeof BigInt; });
  set("window.WebAssembly",      function(){ return typeof WebAssembly; });
  set("window.Proxy",            function(){ return typeof Proxy; });
  set("window.Reflect",          function(){ return typeof Reflect; });

  // ══════════════════════════════════════════════════════════════
  // 4. Document / DOM (约 10 字段)
  // ══════════════════════════════════════════════════════════════
  set("document.documentElement.clientWidth",  function(){ return document.documentElement.clientWidth; });
  set("document.documentElement.clientHeight", function(){ return document.documentElement.clientHeight; });
  set("document.visibilityState",              function(){ return document.visibilityState; });
  set("document.hidden",                       function(){ return document.hidden; });
  set("document.hasFocus()",                   function(){ return document.hasFocus(); });
  set("document.readyState",                   function(){ return document.readyState; });
  set("document.characterSet",                 function(){ return document.characterSet; });
  set("document.compatMode",                   function(){ return document.compatMode; });

  // ══════════════════════════════════════════════════════════════
  // 5. Canvas 2D 指纹 (关键检测区)
  // ══════════════════════════════════════════════════════════════
  set("canvas.toDataURL.basic", function(){
    var c = document.createElement("canvas"); c.width = 300; c.height = 150;
    var x = c.getContext("2d");
    x.fillStyle = "#f60"; x.fillRect(125, 1, 62, 20);
    x.fillStyle = "#069"; x.font = "11pt Arial";
    x.fillText("Cwm fjordbank", 2, 15);
    x.fillStyle = "rgba(102,204,0,0.7)"; x.fillRect(0, 0, 50, 50);
    return c.toDataURL();
  });
  // [FIXED@0.4.5] getImageData unpremultiply 舍入
  set("canvas.getImageData.unpremultiply", function(){
    var c = document.createElement("canvas"); c.width = 2; c.height = 2;
    var x = c.getContext("2d");
    x.fillStyle = "rgba(128,0,255,0.5)"; x.fillRect(0, 0, 2, 2);
    var d = x.getImageData(0, 0, 1, 1).data;
    return d[0] + "," + d[1] + "," + d[2] + "," + d[3];
  });
  set("canvas.measureText", function(){
    var c = document.createElement("canvas"); c.width = 50; c.height = 50;
    var x = c.getContext("2d"); x.font = "14px Arial";
    var m = x.measureText("mmmmmmmmmmlli");
    return JSON.stringify({width: m.width, ab: m.actualBoundingBoxAscent, db: m.actualBoundingBoxDescent,
      lb: m.actualBoundingBoxLeft, rb: m.actualBoundingBoxRight});
  });
  set("canvas.emoji", function(){
    var c = document.createElement("canvas"); c.width = 30; c.height = 30;
    var x = c.getContext("2d"); x.font = "20px serif";
    x.fillText("\uD83D\uDE03", 0, 25);
    return c.toDataURL().length;
  });
  set("canvas.arc.rendering", function(){
    var c = document.createElement("canvas"); c.width = 50; c.height = 50;
    var x = c.getContext("2d");
    x.beginPath(); x.arc(25, 25, 20, 0, Math.PI * 2);
    x.fillStyle = "#aabbcc"; x.fill();
    return c.toDataURL().slice(-40);
  });
  // 像素级 hash (DataDome 常用)
  set("canvas.pixel.hash", function(){
    var c = document.createElement("canvas"); c.width = 16; c.height = 16;
    var x = c.getContext("2d");
    var g = x.createLinearGradient(0, 0, 16, 16);
    g.addColorStop(0, "#ff0000"); g.addColorStop(0.5, "#00ff00"); g.addColorStop(1, "#0000ff");
    x.fillStyle = g; x.fillRect(0, 0, 16, 16);
    var d = x.getImageData(0, 0, 16, 16).data;
    var h = 0; for (var i = 0; i < d.length; i++) h = ((h << 5) - h + d[i]) | 0;
    return h;
  });

  // ══════════════════════════════════════════════════════════════
  // 6. WebGL 指纹 (约 30 字段)
  // ══════════════════════════════════════════════════════════════
  set("webgl.support", function(){
    var c = document.createElement("canvas");
    return !!c.getContext("webgl");
  });
  (function(){
    var c = document.createElement("canvas"), gl;
    try { gl = c.getContext("webgl"); } catch(e) { return; }
    if (!gl) return;
    set("webgl.VERSION",    function(){ return gl.getParameter(gl.VERSION); });
    set("webgl.SL_VERSION", function(){ return gl.getParameter(gl.SHADING_LANGUAGE_VERSION); });
    set("webgl.VENDOR",     function(){ return gl.getParameter(gl.VENDOR); });
    set("webgl.RENDERER",   function(){ return gl.getParameter(gl.RENDERER); });
    var ext = gl.getExtension("WEBGL_debug_renderer_info");
    set("webgl.UNMASKED_VENDOR",   function(){ return ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : "no_ext"; });
    set("webgl.UNMASKED_RENDERER", function(){ return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "no_ext"; });
    // [FIXED@0.4.5] getContextAttributes
    set("webgl.contextAttributes", function(){ return JSON.stringify(gl.getContextAttributes()); });
    set("webgl.MAX_TEXTURE_SIZE",          function(){ return gl.getParameter(gl.MAX_TEXTURE_SIZE); });
    set("webgl.MAX_RENDERBUFFER_SIZE",     function(){ return gl.getParameter(gl.MAX_RENDERBUFFER_SIZE); });
    set("webgl.MAX_VIEWPORT_DIMS",         function(){ return JSON.stringify(Array.from(gl.getParameter(gl.MAX_VIEWPORT_DIMS))); });
    set("webgl.MAX_VERTEX_ATTRIBS",        function(){ return gl.getParameter(gl.MAX_VERTEX_ATTRIBS); });
    set("webgl.MAX_VERTEX_UNIFORM_VECTORS", function(){ return gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS); });
    set("webgl.MAX_FRAGMENT_UNIFORM_VECTORS", function(){ return gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS); });
    set("webgl.MAX_VARYING_VECTORS",       function(){ return gl.getParameter(gl.MAX_VARYING_VECTORS); });
    set("webgl.ALIASED_LINE_WIDTH_RANGE",  function(){ return JSON.stringify(Array.from(gl.getParameter(gl.ALIASED_LINE_WIDTH_RANGE))); });
    set("webgl.ALIASED_POINT_SIZE_RANGE",  function(){ return JSON.stringify(Array.from(gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE))); });
    set("webgl.MAX_COMBINED_TEXTURE_IMAGE_UNITS", function(){ return gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS); });
    set("webgl.supportedExtensions",       function(){ var e = gl.getSupportedExtensions(); return e ? e.sort().join(",") : ""; });
    set("webgl.antialias",                 function(){ return gl.getContextAttributes().antialias; });
    set("webgl.stencil",                   function(){ return gl.getContextAttributes().stencilBits || gl.getParameter(gl.STENCIL_BITS); });
    set("webgl.depth",                     function(){ return gl.getParameter(gl.DEPTH_BITS); });
    // WebGL canvas 渲染指纹
    set("webgl.render.hash", function(){
      gl.clearColor(0.2, 0.4, 0.6, 1.0); gl.clear(gl.COLOR_BUFFER_BIT);
      var p = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p);
      return p[0]+","+p[1]+","+p[2]+","+p[3];
    });
  })();

  // WebGL2
  (function(){
    var c = document.createElement("canvas"), gl2;
    try { gl2 = c.getContext("webgl2"); } catch(e) { return; }
    set("webgl2.support", function(){ return !!gl2; });
    if (!gl2) return;
    set("webgl2.VERSION",    function(){ return gl2.getParameter(gl2.VERSION); });
    set("webgl2.SL_VERSION", function(){ return gl2.getParameter(gl2.SHADING_LANGUAGE_VERSION); });
    set("webgl2.MAX_3D_TEXTURE_SIZE", function(){ return gl2.getParameter(gl2.MAX_3D_TEXTURE_SIZE); });
    set("webgl2.MAX_DRAW_BUFFERS",    function(){ return gl2.getParameter(gl2.MAX_DRAW_BUFFERS); });
  })();

  // ══════════════════════════════════════════════════════════════
  // 7. AudioContext 指纹 (关键检测区)
  // ══════════════════════════════════════════════════════════════
  set("AudioContext.support", function(){ return typeof (window.AudioContext || window.webkitAudioContext); });
  set("AudioContext.sampleRate", function(){
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return "unsupported";
    var ctx = new AC(); var r = ctx.sampleRate; ctx.close(); return r;
  });
  set("AudioContext.maxChannelCount", function(){
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return "unsupported";
    var ctx = new AC(); var r = ctx.destination.maxChannelCount; ctx.close(); return r;
  });
  set("AudioContext.state", function(){
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return "unsupported";
    var ctx = new AC(); var r = ctx.state; ctx.close(); return r;
  });
  set("AudioContext.baseLatency", function(){
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return "unsupported";
    var ctx = new AC(); var r = ctx.baseLatency; ctx.close(); return r;
  });
  set("OfflineAudioContext.support", function(){ return typeof OfflineAudioContext; });

  // ══════════════════════════════════════════════════════════════
  // 8. CSS / getComputedStyle (0.4.5 修复重点区)
  // ══════════════════════════════════════════════════════════════
  // [FIXED@0.4.5] CSS calc 色值
  set("css.calc.color", function(){
    var d = document.createElement("div"); document.body.appendChild(d);
    d.style.cssText = "width:0;height:0;position:absolute;color:rgb(calc(50 + 50), calc(100 + 55), calc(200 + 55))";
    var c = getComputedStyle(d).color; d.remove(); return c;
  });
  // [FIXED@0.4.5] CSS transform 矩阵精度
  set("css.transform.matrix", function(){
    var d = document.createElement("div"); document.body.appendChild(d);
    d.style.cssText = "width:100px;height:100px;position:absolute;transform:perspective(500px) rotateX(30deg) rotateY(45deg) scale3d(1.5,1.5,1.5)";
    var t = getComputedStyle(d).transform; d.remove(); return t;
  });
  // [FIXED@0.4.5] scroll 容器含滚动条
  set("css.scroll.dimensions", function(){
    var d = document.createElement("div"); document.body.appendChild(d);
    d.style.cssText = "width:200px;height:200px;overflow:scroll;position:absolute";
    d.innerHTML = "<div style='width:300px;height:300px'></div>";
    var cs = getComputedStyle(d);
    var r = {width: cs.width, height: cs.height, cw: d.clientWidth, ch: d.clientHeight,
             ow: d.offsetWidth, oh: d.offsetHeight, sw: d.scrollWidth, sh: d.scrollHeight};
    d.remove(); return JSON.stringify(r);
  });
  set("css.font.computed", function(){
    var d = document.createElement("div"); document.body.appendChild(d);
    d.style.cssText = "font: 16px/1.5 serif; position: absolute;";
    d.textContent = "test";
    var cs = getComputedStyle(d);
    var r = {fontFamily: cs.fontFamily, fontSize: cs.fontSize, lineHeight: cs.lineHeight, fontWeight: cs.fontWeight};
    d.remove(); return JSON.stringify(r);
  });
  // matchMedia (DataDome 检测)
  set("matchMedia.prefersColorScheme", function(){ return window.matchMedia("(prefers-color-scheme: dark)").matches; });
  set("matchMedia.prefersReducedMotion", function(){ return window.matchMedia("(prefers-reduced-motion: reduce)").matches; });
  set("matchMedia.hover",         function(){ return window.matchMedia("(hover: hover)").matches; });
  set("matchMedia.pointer",       function(){ return window.matchMedia("(pointer: fine)").matches; });
  set("matchMedia.anyHover",      function(){ return window.matchMedia("(any-hover: hover)").matches; });
  set("matchMedia.anyPointer",    function(){ return window.matchMedia("(any-pointer: fine)").matches; });
  set("matchMedia.forcedColors",  function(){ return window.matchMedia("(forced-colors: active)").matches; });
  set("matchMedia.invertedColors",function(){ return window.matchMedia("(inverted-colors: inverted)").matches; });

  // ══════════════════════════════════════════════════════════════
  // 9. Performance / Timing
  // ══════════════════════════════════════════════════════════════
  set("performance.now.type",        function(){ return typeof performance.now; });
  set("performance.now.resolution",  function(){ var a = performance.now(), b = performance.now(); return b - a; });
  set("performance.timeOrigin",      function(){ return typeof performance.timeOrigin; });
  set("PerformanceObserver",         function(){ return typeof PerformanceObserver; });

  // ══════════════════════════════════════════════════════════════
  // 10. Blob / File / 编码
  // ══════════════════════════════════════════════════════════════
  // [FIXED@0.4.5] Blob endings
  set("blob.endings.native", function(){
    var b = new Blob(["line1\nline2"], {endings: "native"});
    // 同步读不了 Blob, 返回 size 差异即可判断 CRLF 还是 LF
    return b.size; // LF=11, CRLF=12
  });
  set("TextEncoder",   function(){ return typeof TextEncoder; });
  set("TextDecoder",   function(){ return typeof TextDecoder; });

  // ══════════════════════════════════════════════════════════════
  // 11. Date / Intl / Timezone
  // ══════════════════════════════════════════════════════════════
  set("date.getTimezoneOffset",   function(){ return new Date().getTimezoneOffset(); });
  set("Intl.DateTimeFormat.tz",   function(){ return Intl.DateTimeFormat().resolvedOptions().timeZone; });
  set("Intl.DateTimeFormat.locale", function(){ return Intl.DateTimeFormat().resolvedOptions().locale; });
  set("Intl.NumberFormat.locale", function(){ return Intl.NumberFormat().resolvedOptions().locale; });
  set("Date.toString.tz",        function(){ return new Date(0).toString().match(/\((.+)\)/)?.[1] || ""; });
  set("Date.toLocaleString",     function(){ return new Date(0).toLocaleString(); });

  // ══════════════════════════════════════════════════════════════
  // 12. 事件 / 交互 (0.4.5 修复区)
  // ══════════════════════════════════════════════════════════════
  // [FIXED@0.4.5] MouseEvent 坐标
  set("MouseEvent.construct", function(){
    var e = new MouseEvent("click", {clientX: 100, clientY: 200, screenX: 100, screenY: 200});
    return JSON.stringify({clientX: e.clientX, clientY: e.clientY, pageX: e.pageX, pageY: e.pageY,
      offsetX: e.offsetX, offsetY: e.offsetY, layerX: e.layerX, layerY: e.layerY});
  });
  set("PointerEvent.support", function(){ return typeof PointerEvent; });
  set("TouchEvent.support",   function(){ return typeof TouchEvent; });
  set("DeviceOrientationEvent", function(){ return typeof DeviceOrientationEvent; });
  set("DeviceMotionEvent",      function(){ return typeof DeviceMotionEvent; });

  // ══════════════════════════════════════════════════════════════
  // 13. Media / 设备枚举
  // ══════════════════════════════════════════════════════════════
  // [FIXED@0.4.5] HTMLMediaElement 成员
  set("HTMLMediaElement.canPlayType.mp4", function(){
    var v = document.createElement("video");
    return v.canPlayType('video/mp4; codecs="avc1.42E01E, mp4a.40.2"');
  });
  set("HTMLMediaElement.canPlayType.webm", function(){
    var v = document.createElement("video");
    return v.canPlayType('video/webm; codecs="vp8, vorbis"');
  });
  set("HTMLMediaElement.canPlayType.ogg", function(){
    var v = document.createElement("video");
    return v.canPlayType('video/ogg; codecs="theora"');
  });
  set("HTMLVideoElement.prototype.keys", function(){
    var keys = []; for (var k in HTMLVideoElement.prototype) keys.push(k);
    keys.sort(); return keys.length + ":" + keys.slice(0, 10).join(",");
  });
  set("speechSynthesis.getVoices", function(){
    if (!window.speechSynthesis) return "unsupported";
    var v = window.speechSynthesis.getVoices();
    return v.length + ":" + v.slice(0, 3).map(function(x){ return x.name; }).join(",");
  });

  // ══════════════════════════════════════════════════════════════
  // 14. Crypto
  // ══════════════════════════════════════════════════════════════
  set("crypto.subtle",          function(){ return typeof (crypto && crypto.subtle); });
  set("crypto.getRandomValues", function(){
    var a = new Uint8Array(4); crypto.getRandomValues(a);
    return a[0] > 0 || a[1] > 0 || a[2] > 0 || a[3] > 0 ? "works" : "all_zero";
  });

  // ══════════════════════════════════════════════════════════════
  // 15. 权限 / 安全
  // ══════════════════════════════════════════════════════════════
  // [FIXED@0.4.5] iframe 权限策略
  set("Permissions.query.support", function(){ return typeof (navigator.permissions && navigator.permissions.query); });
  set("Notification.permission",   function(){ return typeof Notification !== "undefined" ? Notification.permission : "unsupported"; });

  // ══════════════════════════════════════════════════════════════
  // 16. Storage / Worker / Service Worker
  // ══════════════════════════════════════════════════════════════
  set("Worker.support",         function(){ return typeof Worker; });
  set("SharedWorker.support",   function(){ return typeof SharedWorker; });
  set("ServiceWorker.support",  function(){ return typeof navigator.serviceWorker; });

  // ══════════════════════════════════════════════════════════════
  // 17. WebRTC
  // ══════════════════════════════════════════════════════════════
  set("RTCPeerConnection.support", function(){ return typeof RTCPeerConnection; });

  // ══════════════════════════════════════════════════════════════
  // 18. 原型链 / toString 检测 (反检测区)
  // ══════════════════════════════════════════════════════════════
  set("navigator.toString",     function(){ return navigator.toString(); });
  set("navigator.__proto__",    function(){ return Object.getPrototypeOf(navigator).constructor.name; });
  set("window.toString",        function(){ return window.toString(); });
  set("document.toString",      function(){ return document.toString(); });
  set("eval.toString",          function(){ return eval.toString().slice(0, 40); });
  set("setTimeout.toString",    function(){ return setTimeout.toString().slice(0, 50); });
  set("HTMLCanvasElement.toDataURL.toString", function(){ return HTMLCanvasElement.prototype.toDataURL.toString().slice(0, 50); });

  // ══════════════════════════════════════════════════════════════
  // 19. Math 精度 (DataDome 随机输入比对)
  // ══════════════════════════════════════════════════════════════
  set("Math.tan(-1e300)",   function(){ return Math.tan(-1e300); });
  set("Math.sin(1)",        function(){ return Math.sin(1); });
  set("Math.cos(1)",        function(){ return Math.cos(1); });
  set("Math.atan2(1,2)",    function(){ return Math.atan2(1, 2); });
  set("Math.exp(1)",        function(){ return Math.exp(1); });
  set("Math.log(2)",        function(){ return Math.log(2); });
  set("Math.sqrt(2)",       function(){ return Math.sqrt(2); });
  set("Math.pow(2,32)",     function(){ return Math.pow(2, 32); });
  set("Math.E",             function(){ return Math.E; });
  set("Math.PI",            function(){ return Math.PI; });
  set("Math.LN2",           function(){ return Math.LN2; });
  set("Math.SQRT2",         function(){ return Math.SQRT2; });
  set("Math.fround(1.1)",   function(){ return Math.fround(1.1); });
  set("Math.cbrt(27.3)",    function(){ return Math.cbrt(27.3); });
  set("Math.expm1(1)",      function(){ return Math.expm1(1); });
  set("Math.log1p(1)",      function(){ return Math.log1p(1); });
  set("Math.sinh(1)",       function(){ return Math.sinh(1); });
  set("Math.cosh(1)",       function(){ return Math.cosh(1); });
  set("Math.tanh(1)",       function(){ return Math.tanh(1); });
  set("Math.asinh(1)",      function(){ return Math.asinh(1); });
  set("Math.acosh(2)",      function(){ return Math.acosh(2); });
  set("Math.atanh(0.5)",    function(){ return Math.atanh(0.5); });

  // ══════════════════════════════════════════════════════════════
  // 20. 杂项 (DataDome 已知检测项)
  // ══════════════════════════════════════════════════════════════
  set("Error.stack.format", function(){
    try { throw new Error("test"); } catch(e) { return e.stack.split("\n").slice(0,3).join("|"); }
  });
  set("Function.toString.native", function(){
    return Function.prototype.toString.call(Array.prototype.push).slice(0, 50);
  });
  set("Symbol.toStringTag.support", function(){ return typeof Symbol.toStringTag; });
  set("Reflect.ownKeys.window.length", function(){
    // DataDome 检查 window 上暴露的属性数量
    return Reflect.ownKeys(window).length;
  });
  set("Object.keys.navigator.length", function(){
    return Object.keys(navigator).length;
  });
  set("iframe.contentWindow.length", function(){
    var f = document.createElement("iframe"); document.body.appendChild(f);
    var r = f.contentWindow.length; f.remove(); return r;
  });

  // ── 总计 ──
  F["__fieldCount"] = Object.keys(F).length;
  F["__timestamp"] = new Date().toISOString();
  F["__userAgent"] = navigator.userAgent;

  return F;
})()
