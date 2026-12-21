# DataDome 字段对比报告

| 维度 | 数量 |
|---|---|
| 共有字段 | 202 |
| ✅ 值相同 | 172 |
| ❌ 值不同 | 30 |
| ⚠️ 有错误 | 0 |
| 仅 ruyijs | 0 |
| 仅 Firefox | 0 |

## 差异字段

| 严重程度 | 字段 | ruyijs | Firefox |
|---|---|---|---|
| CRITICAL | `canvas.arc.rendering` | `MzI4RTA1QjI5RjE1MoEcqQAAAABJRU5ErkJggg==` | `NDVDOTVBQTg4QzAwlQ0adwAAAABJRU5ErkJggg==` |
| CRITICAL | `canvas.emoji` | `954` | `1846` |
| CRITICAL | `canvas.getImageData.unpremultiply` | `128,0,255,128` | `127,0,255,128` |
| CRITICAL | `canvas.toDataURL.basic` | `data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAASwAAACWCAYAAA` | `data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAASwAAACWCAYAAA` |
| CRITICAL | `webgl.MAX_VERTEX_UNIFORM_VECTORS` | `4095` | `4096` |
| CRITICAL | `webgl.RENDERER` | `ANGLE (Intel, Intel(R) UHD Graphics 630 Direct3D11 vs_5_0 ps` | `ANGLE (Intel, Intel(R) Arc(TM) A750 Graphics Direct3D11 vs_5` |
| CRITICAL | `webgl.UNMASKED_RENDERER` | `ANGLE (Intel, Intel(R) UHD Graphics 630 Direct3D11 vs_5_0 ps` | `ANGLE (Intel, Intel(R) Arc(TM) A750 Graphics Direct3D11 vs_5` |
| CRITICAL | `webgl.supportedExtensions` | `ANGLE_instanced_arrays,EXT_blend_minmax,EXT_color_buffer_hal` | `ANGLE_instanced_arrays,EXT_blend_minmax,EXT_color_buffer_hal` |
| HIGH | `Reflect.ownKeys.window.length` | `1000` | `989` |
| HIGH | `css.scroll.dimensions` | `{"width":"200px","height":"200px","cw":183,"ch":183,"ow":200` | `{"width":"200px","height":"200px","cw":200,"ch":200,"ow":200` |
| HIGH | `navigator.connection.downlink` | `UNDEFINED` | `None` |
| HIGH | `navigator.connection.effectiveType` | `UNDEFINED` | `None` |
| HIGH | `navigator.connection.rtt` | `UNDEFINED` | `None` |
| HIGH | `navigator.deviceMemory` | `UNDEFINED` | `None` |
| HIGH | `navigator.hardwareConcurrency` | `8` | `22` |
| HIGH | `navigator.mimeTypes.length` | `2` | `0` |
| HIGH | `navigator.plugins.length` | `5` | `0` |
| HIGH | `navigator.plugins[0].name` | `PDF Viewer` | `none` |
| HIGH | `navigator.serial` | `undefined` | `object` |
| HIGH | `navigator.userAgent` | `Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:160.0) Gecko/20` | `Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:153.0) Gecko/20` |
| HIGH | `navigator.webdriver` | `False` | `True` |
| HIGH | `screen.isExtended` | `UNDEFINED` | `None` |
| HIGH | `window.outerHeight` | `1080` | `877` |
| HIGH | `window.outerWidth` | `1920` | `1536` |
| HIGH | `window.screenX` | `0` | `4` |
| HIGH | `window.screenY` | `0` | `4` |
| MEDIUM | `Error.stack.format` | `@<eval>:438:17|safe@<eval>:19:36|set@<eval>:20:36` | `@debugger eval code line 311 > eval:438:17|safe@debugger eva` |
| MEDIUM | `HTMLVideoElement.prototype.keys` | `380:ATTRIBUTE_NODE,CDATA_SECTION_NODE,COMMENT_NODE,DOCUMENT_` | `401:ATTRIBUTE_NODE,CDATA_SECTION_NODE,COMMENT_NODE,DOCUMENT_` |
| MEDIUM | `document.documentMode` | `UNDEFINED` | `None` |
| MEDIUM | `document.readyState` | `complete` | `interactive` |