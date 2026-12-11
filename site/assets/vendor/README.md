# Vendored 第三方库（运行时无 CDN）

本目录是构建期与浏览器端唯一使用的第三方代码，全部从 jsDelivr 下载后固定版本、随站点一起分发。
**构建与运行都不访问任何 CDN。**

| 文件 | 版本 | 许可证 | 用途 |
| --- | --- | --- | --- |
| `marked/marked.min.js` | marked **12.0.2**（UMD） | MIT | build.cjs 在 Node 里 require，负责 Markdown → HTML |
| `highlight/highlight.min.js` | highlight.js **11.10.0**（UMD，官方 cdn-assets 构建） | BSD-3-Clause | build.cjs 做代码高亮；book.js 对未高亮的代码块做兜底 |
| `highlight/github.min.css` | 随 11.10.0 发布 | BSD-3-Clause | 浅色主题代码配色（由 book.js 按主题启用/禁用） |
| `highlight/github-dark.min.css` | 随 11.10.0 发布 | BSD-3-Clause | 深色主题代码配色 |

## SHA-256 校验值

```text
15fabce5b65898b32b03f5ed25e9f891a729ad4c0d6d877110a7744aa847a894  marked/marked.min.js
471ef9ae90c407af440fcdc48edfeeb562106b3267bd12d99071c162fb52ed32  highlight/highlight.min.js
3a9a5def8b9c311e5ae43abde85c63133185eed4f0d9f67fea4b00a8308cf066  highlight/github.min.css
9f208d022102b1d0c7aebfecd8e42ca7997d5de636649d2b31ea63093d809019  highlight/github-dark.min.css
```

## 重新下载（固定版本）

在 `harness-textbook/assets/vendor` 目录执行：

```bash
set -e
curl -sS -L -o marked/marked.min.js        https://cdn.jsdelivr.net/npm/marked@12.0.2/marked.min.js
curl -sS -L -o marked/LICENSE.md           https://cdn.jsdelivr.net/npm/marked@12.0.2/LICENSE.md
curl -sS -L -o highlight/highlight.min.js  https://cdn.jsdelivr.net/npm/@highlightjs/cdn-assets@11.10.0/highlight.min.js
curl -sS -L -o highlight/github.min.css    https://cdn.jsdelivr.net/npm/@highlightjs/cdn-assets@11.10.0/styles/github.min.css
curl -sS -L -o highlight/github-dark.min.css https://cdn.jsdelivr.net/npm/@highlightjs/cdn-assets@11.10.0/styles/github-dark.min.css
curl -sS -L -o highlight/LICENSE           https://cdn.jsdelivr.net/npm/@highlightjs/cdn-assets@11.10.0/LICENSE
shasum -a 256 marked/marked.min.js highlight/highlight.min.js highlight/github.min.css highlight/github-dark.min.css
```

## 加载验证

```bash
node -e "const m=require('./marked/marked.min.js'); console.log('marked ok:', m.parse('# hi').indexOf('<h1>'===0));"
node -e "const h=require('./highlight/highlight.min.js'); console.log('hljs ok:', h.versionString, !!h.getLanguage('typescript'));"
```

两个库都是 UMD 构建，`require()` 与 `<script>` 均可用；固定版本以保证构建可复现。
