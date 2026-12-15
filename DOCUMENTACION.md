# Iberlamp 网站功能文档

本文档说明 Iberlamp 静态网站的结构、页面地图、多语言实现方式、交互功能与动画效果，供后续维护、内容更新与部署参考。

- 站点类型：纯静态 HTML / CSS / JavaScript，无构建框架、无后端。
- 源语言：西班牙语（站点根目录）。
- 支持语言：西班牙语 `es`（默认）、英语 `en`、简体中文 `zh`。
- 语言切换按钮显示规则：在 ES 页面下按钮显示 **EN**；在 EN 页面下按钮显示 **ES**；在中文页面下按钮显示 **ES**。
- 语言记忆：仅在当前浏览器会话内记住用户手动选择的语言（`sessionStorage`，非 `localStorage`）。关闭标签页/浏览器后清空，下次进入仍按默认 ES 展示。
- 跨页面语言保持：用户手动切换语言后，再点击菜单进入其他页面，目标页面会沿用同一语言（通过 `sessionStorage` 在各页面间传递并跳转到对应语言目录下的同名页面）。
- 规范域名：`https://iberlamp.com/`。

---

## 1. 站点地图

站点共 11 个页面，每种语言各一份，合计 33 个 HTML 页面。文件名在所有语言中保持一致。

| 页面 | 西班牙语（根目录） | 英语 | 简体中文 |
| --- | --- | --- | --- |
| 首页 | `/index.html` → `/` | `/en/index.html` → `/en/` | `/zh/index.html` → `/zh/` |
| 关于我们 | `/sobre-nosotros.html` | `/en/sobre-nosotros.html` | `/zh/sobre-nosotros.html` |
| 产品 | `/productos.html` | `/en/productos.html` | `/zh/productos.html` |
| 项目 | `/proyectos.html` | `/en/proyectos.html` | `/zh/proyectos.html` |
| 博客列表 | `/blog.html` | `/en/blog.html` | `/zh/blog.html` |
| 文章：户外照明的种类 | `/blog-iluminacion-exterior.html` | `/en/blog-iluminacion-exterior.html` | `/zh/blog-iluminacion-exterior.html` |
| 文章：EPOXI + GRAFENO | `/blog-epoxi-grafeno.html` | `/en/blog-epoxi-grafeno.html` | `/zh/blog-epoxi-grafeno.html` |
| 文章：光与景观 | `/blog-luz-paisaje.html` | `/en/blog-luz-paisaje.html` | `/zh/blog-luz-paisaje.html` |
| 文章：色温 | `/blog-temperatura-color.html` | `/en/blog-temperatura-color.html` | `/zh/blog-temperatura-color.html` |
| 联系 | `/contacto.html` | `/en/contacto.html` | `/zh/contacto.html` |
| 法律声明 | `/aviso-legal.html` | `/en/aviso-legal.html` | `/zh/aviso-legal.html` |

说明：

- 西班牙语沿用原有 URL，不破坏既有外链与搜索引擎收录。
- 子目录页面与根目录页面同名，站内导航、搜索索引与页脚链接都使用相对文件名，因此在三种语言下行为一致。
- 首页在子目录中以 `index.html` 提供，同时兼容 `/en/`、`/zh/` 目录默认页访问。

---

## 2. 多语言实现

### 2.1 方案概述

采用**静态镜像**方案：每种语言生成独立的 HTML 文件，而不是在浏览器端实时替换文本。优点是：

- 搜索引擎可以分别索引三种语言的内容；
- 页面到达时即为目标语言，不会出现“先显示西班牙语再切换”的闪烁；
- 不依赖 JavaScript 才能阅读正文。

西班牙语根目录页面是内容的**唯一源文件**。英语与中文页面由构建脚本从西班牙语源文件生成，不应手工编辑。

### 2.2 语言自动检测与跨页面语言保持

语言检测逻辑统一在 `assets/js/i18n.js` 中，所有页面（含首页与内页）均加载该脚本；不再在根目录 `index.html` 中单独维护内联检测脚本。

逻辑顺序：

1. 页面加载时，读取 `sessionStorage` 中的 `iberlamp-lang`：
   - 若有已保存语言且与当前页面语言不一致 → 跳转到该语言目录下的同名页面（例如从 `/sobre-nosotros.html` 切中文后，点「关于我们」会进入 `/zh/sobre-nosotros.html`）；
   - 若无已保存语言 → 继续第 2 步。
2. 没有保存值时读取浏览器语言（`navigator.languages[0]`，回退到 `navigator.language`）：
   - `es-*` → 留在当前西班牙语页面；
   - `zh-*`（含 `zh-CN`、`zh-TW`、`zh-HK` 等）→ 跳转 `zh/`；
   - 其他所有语言（含空值）→ 跳转 `en/`。
3. 访问根目录的其他页面（非首页）不会触发自动跳转，保证深层链接稳定。

用户通过任意语言切换器手动选择语言时，点击事件会把所选语言写入 `sessionStorage["iberlamp-lang"]`，之后在本会话内再次访问任何页面都会沿用该选择。关闭标签页/浏览器后 `sessionStorage` 清空，下次进入仍按默认 ES 展示。

### 2.3 语言切换器

每个页面提供两处入口，均展示 `ES / EN / 中文` 三种语言：

1. 页头右侧 `.lang-picker` 下拉切换器；
2. 移动端全屏菜单底部（`mobile-menu__lang`，位于菜单页脚上方）。

语言切换按钮（`.lang-btn`）按当前页面语言动态显示**目标语言**：

- 当前页面是 **ES** → 按钮显示 **EN**；
- 当前页面是 **EN** → 按钮显示 **ES**；
- 当前页面是 **中文** → 按钮显示 **ES**。

切换器链接始终指向当前页面对应的其他语言版本，而不是统一回到首页。例如在 `/en/productos.html` 点击 `中文` 会进入 `/zh/productos.html`。当前语言以 `is-active` 类和 `aria-current="true"` 标记。

点击语言选项后，所选语言会写入 `sessionStorage`，并在本会话内保持。

### 2.4 SEO 元数据

每个生成页面（含西班牙语根页面）的 `<head>` 中有一段由 `<!-- i18n:head -->` 包裹的标记块，包含：

- `<link rel="canonical">`：指向当前语言版本的规范 URL；
- `<link rel="alternate" hreflang="es|en|zh">`：三种语言互相声明；
- `<link rel="alternate" hreflang="x-default">`：默认指向英语版本；
- `<meta property="og:locale">`：当前语言区域（`es_ES` / `en_US` / `zh_CN`）；
- `<meta property="og:locale:alternate">`：其余语言；
- `<meta property="og:url">`：当前语言版本的绝对 URL。

`og:image` 统一使用绝对地址 `https://iberlamp.com/assets/img/...`，避免子目录相对路径失效。`<html lang="...">` 在生成页面中分别设为 `es`、`en`、`zh`。

### 2.5 翻译范围与保留项

已翻译：

- 导航、按钮、页脚、表单标签与占位符、表单成功提示；
- 全部页面标题、正文、列表、引言、图注；
- 产品分类筛选名称、80 个产品卡片的名称与描述、系列说明；
- 博客文章标题、导语、正文、目录、常见问题；
- 图片 `alt`、`aria-label`、`title`、`placeholder`；
- `data-name`、`data-desc`、`data-series` 等供快速查看弹窗使用的数据属性；
- 搜索索引条目、搜索结果提示、产品计数、弹窗系列标签、表单按钮状态等动态字符串。

刻意保留原文、不翻译：

- 品牌与产品系列名：Iberlamp、Pilot、Fox、Zerouno、Cap、Nome、Slide、Nevada、Arena、Tower、Poste 等；
- 缩写与技术参数：LED、IP44/IP54/IP65/IP67、W、K、3000K/4000K、B2B、EPOXI、GRAFENO、S.L.、型号编码（如 `B-003027 · 12 W · IP65`）；
- 电话、邮箱、地址、社交平台名称（Instagram、LinkedIn）、行业协会名称（FEDAI、Lightingspain）；
- 法律主体名称 `Yuniko Light S.L.`。

法律声明页在英语和中文版本顶部增加提示：译文仅供参考，如与西班牙语版本不一致，以西班牙语版本为准。

### 2.6 翻译词典与构建脚本

翻译词典位于 `i18n/`，按页面或主题拆分：

| 文件 | 内容 |
| --- | --- |
| `shared.json` | 导航、页头页脚、表单通用文案、分类、通用标签、装饰性大字 |
| `products.json` | 产品名称、产品描述、系列说明、产品图 `alt` |
| `home.json` | 首页 Hero、章节、数据、博客推荐、展厅、CTA |
| `product-page.json` | 产品页 Hero、目录区块、CTA |
| `about.json` | 关于页宣言、历史、价值观、时间线、团队、承诺 |
| `projects.json` | 项目页 Hero、项目卡片、方法、CTA、图片 `alt` |
| `contact.json` | 联系页 Hero、信息卡、表单、地图、图片 `alt` |
| `blog.json` | 博客列表页 |
| `article-temperatura.json` | 色温文章 |
| `article-paisaje.json` | 花园照明文章 |
| `article-epoxi.json` | EPOXI + GRAFENO 文章 |
| `article-iluminacion.json` | 户外照明种类长文 |
| `legal.json` | 法律声明 |

每个条目的结构为：

```json
{
  "西班牙语原文": { "en": "English text", "zh": "中文文本" }
}
```

匹配规则：

- 以 HTML 文本节点或可翻译属性的完整内容精确匹配；
- 匹配前会去掉首尾空白并折叠连续空白，因此换行与缩进不影响命中；
- 替换时保留源文本节点原有的前后空白，避免破坏内联排版；
- 对于 `Vista rápida de …`、`Serie …` 等动态组合文案，脚本会拆分后递归翻译；
- 词典键必须是西班牙语源文件中的原文，修改源站文案后需同步更新词典键。

构建脚本：`tools/build_i18n.py`

```bash
# 生成 en/ 与 zh/ 页面，并更新根目录西班牙语页面的头部、切换器和脚本引用
python3 tools/build_i18n.py

# 同时输出未翻译清单到 /tmp/opencode/i18n-untranslated.txt
python3 tools/build_i18n.py --report
```

构建过程会：

1. 为根目录 11 个西班牙语页面幂等地补入 SEO 标记块、语言切换器、移动菜单切换器、首页检测脚本，并把 `main.js`、`style.css` 版本号更新到 `?v=8` / `?v=7`；
2. 从根目录页面读取源 HTML，生成 `en/`、`zh/` 两份镜像；
3. 将镜像页面中的 `assets/...` 路径改写为 `../assets/...`；
4. 在生成的页面中注入 `assets/js/i18n.js`（位于 `main.js` 之前）并移除首页检测脚本；
5. 翻译文本节点与 `alt`、`aria-label`、`placeholder`、`title`、`content`、`data-message`、`data-label`、`data-name`、`data-desc`、`data-series` 属性；
6. 为法律声明译文加入“以西班牙语版本为准”的提示。

未翻译清单中剩下的条目通常是型号、单位、专有名词、地址与 URL，属于预期保留项。

### 2.7 动态字符串

`assets/js/i18n.js` 根据 `<html lang>` 选择当前语言，并暴露 `window.IBERLAMP_I18N`：

- `searchIndex`：三种语言各自的站内搜索索引（页面、文章、产品系列）；
- `searchEmpty` / `searchNoResults`：搜索面板的空状态与无结果提示；
- `productCount(n)`：产品筛选结果计数（含单复数）；
- `modalProduct`、`series(name)`：快速查看弹窗的产品与系列标签；
- `formThanks`、`formSent`、`formSend`：表单成功提示与按钮状态。

`main.js` 通过 `window.IBERLAMP_I18N` 读取上述字符串；若该文件未加载，则回退到原有西班牙语文本，保证可用性。脚本同时监听 `[data-lang]` 点击，写入 `sessionStorage` 记住用户选择；在本会话内，切换语言后进入其他页面会保持相同语言。

### 2.8 样式适配

`assets/css/style.css` 末尾的 “Multilingual adjustments” 部分包含：

- 中文语言下的字体栈：在 `Fira Sans Condensed` 之后追加 `PingFang SC`、`Hiragino Sans GB`、`Microsoft YaHei`、`Noto Sans SC`、`Source Han Sans SC` 等 CJK 字体；
- 中文正文行高、标题行高与字距微调，避免汉字拥挤；
- 英文长标题的换行保护；
- 移动菜单语言切换器样式；
- 法律声明译文提示框样式。

---

## 3. 目录结构

```text
iberlamp/
├── index.html                     # 西班牙语首页（源文件）
├── sobre-nosotros.html
├── productos.html
├── proyectos.html
├── blog.html
├── blog-iluminacion-exterior.html
├── blog-epoxi-grafeno.html
├── blog-luz-paisaje.html
├── blog-temperatura-color.html
├── contacto.html
├── aviso-legal.html
├── en/                            # 英语镜像（生成，勿手改）
│   └── … 同名 HTML
├── zh/                            # 简体中文镜像（生成，勿手改）
│   └── … 同名 HTML
├── assets/
│   ├── css/
│   │   ├── fonts.css              # 本地 Fira Sans Condensed
│   │   └── style.css              # 全站样式 + 多语言适配
│   ├── js/
│   │   ├── i18n.js                # 语言、搜索索引、动态 UI 文案
│   │   └── main.js                # 全站交互
│   └── img/                       # 图片、产品图、目录图、图标
├── i18n/                          # 翻译词典（英语 / 中文）
│   └── *.json
└── tools/
    └── build_i18n.py              # 多语言构建与未翻译报告
```

页面资源引用：

- 根目录页面使用 `assets/...`；
- `en/`、`zh/` 页面使用 `../assets/...`；
- 首页 `og:image` 使用绝对 URL；
- 三种语言的同名页面之间通过相对路径互相链接。

---

## 4. 页面结构与通用组件

### 4.1 全局结构

每个页面包含：

1. **预加载层** `.preloader`：品牌标识与进度线，页面加载后淡出；
2. **顶部信息栏** `.topbar`：B2B 入口、邮箱/电话与语言切换器；
3. **页头** `.header`：品牌 Logo、主导航、搜索按钮、产品目录按钮（指向 `productos.html`）、移动端汉堡按钮；
4. **搜索面板** `.search-panel`：全屏搜索层；
5. **移动菜单** `.mobile-menu`：全屏导航、语言切换、联系方式与社交链接；
6. **主内容** `<main id="main">`：各页面主体；
7. **页脚** `.footer`：品牌简介、导航、产品分类、联系方式、社交链接、版权与法律链接；
8. **返回顶部** `.to-top`；
9. **滚动进度条** `.scroll-progress`。

### 4.2 首页

- Hero 全屏轮播（5 张系列图，自动播放、手动切换、触摸滑动）；
- 品牌宣言与数据统计（1975、80+、20+ 等，进入视口时数字递增）；
- 产品分类卡片（壁灯、柱灯、投光灯等）；
- 首页产品横向滑动栏；
- EPOXI + GRAFENO 技术区块与数据；
- 项目/展厅图文区；
- 博客推荐文章；
- 订阅与联系 CTA；
- 快速查看弹窗与表单。

### 4.3 产品页

- 页头 Hero；
- 系列筛选按钮：全部、壁灯、吸顶灯、柱灯、投光灯、嵌入式灯、路灯、灯柱；
- 产品网格：80 个产品卡片，含系列、名称、型号、功率、防护等级、色温、描述与图片；
- 筛选时实时更新可见数量（如 `80 款产品`）；
- 点击产品图片打开快速查看弹窗，展示大图、系列、名称、规格、描述与参数；
- 支持键盘 `Esc` 关闭弹窗，关闭后焦点回到触发按钮。

### 4.4 关于、项目、博客、联系、法律

- 关于页：品牌宣言、历史时间线、价值观、团队、承诺与数据；
- 项目页：项目卡片、方法步骤、CTA；
- 博客列表：文章卡片、分类与日期；
- 文章页：Hero、正文、目录、图注、常见问题、相关 CTA；
- 联系页：信息卡、联系表单、地图与订阅；
- 法律声明：身份信息、知识产权、责任、链接、个人数据、Cookie、适用法律、修改条款。

### 4.5 表单

联系表单与订阅表单使用 `data-form` 标记：

- 提交时阻止默认刷新；
- 校验所有 `required` 字段，空值字段边框短暂变红；
- 校验通过后显示成功文案（文案来自 `data-message`，已按语言翻译）；
- 提交按钮文字切换为“已发送 / Sent”，6 秒后恢复；
- 表单在 6 秒后重置。

当前为纯前端演示，不会真正发送邮件；接入后端或表单服务时需替换 `main.js` 中 `Forms` 段落的提交逻辑。

---

## 5. 动画与交互

所有动画在 `prefers-reduced-motion: reduce` 下会被关闭或退化为静态状态。

### 5.1 预加载

- `.preloader` 在 `load` 后约 450ms 淡出，最长 2.6s 强制隐藏；
- 内部 Logo 有脉冲动画，进度线循环扫过；
- 隐藏后从 DOM 移除。

### 5.2 页头与滚动

- 页头滚动超过 24px 时添加 `is-scrolled`，改变背景与阴影；
- 顶部滚动进度条按页面滚动比例缩放；
- 滚动超过 680px 显示返回顶部按钮，点击平滑回到顶部；
- 滚动事件通过 `requestAnimationFrame` 节流。

### 5.3 视差

- 带 `data-parallax="0.05"` 等属性的装饰大字与图片随滚动产生位移；
- 位移量基于元素中心与视口中心的距离计算；
- 元素离开视口上下 200px 范围时跳过计算。

### 5.4 进入视口动画

- `[data-reveal]` 元素默认透明并带有位移或遮罩；
- `IntersectionObserver` 在元素进入视口 12% 时添加 `is-in`，触发淡入、上移或遮罩揭开；
- 支持 `data-reveal="left|right|mask"` 变体；
- 通过 `style="--delay: 120ms"` 控制同组元素的错峰延迟；
- 不支持 `IntersectionObserver` 时直接显示全部内容。

### 5.5 首页 Hero 轮播

- 每 6.5s 自动切换，切换时交叉淡入淡出约 1.4s；
- 图片带缓慢推近（Ken Burns / zoom）动画；
- 文字在停留 2s 后淡出，切换时重新出现；
- 圆点导航带进度动画；
- 鼠标悬停、键盘聚焦时暂停，离开后继续；
- 支持触摸/指针横向滑动切换；
- 减少动态效果时禁用自动播放。

### 5.6 数字递增

- 带 `data-count` 的数字在进入视口 50% 时从 0 递增到目标值；
- 动画时长 1.7s，使用三次缓出；
- 支持小数位。

### 5.7 跑马灯

- 首页技术关键词与趋势区块使用无缝横向滚动（`marquee` / `trendsMarquee`）；
- 鼠标悬停时暂停。

### 5.8 内页 Hero 淡出

- 带 `.page-hero--fade` 的内页 Hero 在页面加载后约 3s 自动揭示文字并压暗图片，形成进入节奏。

### 5.9 产品横向滑动

- 首页产品栏通过左右按钮按卡片宽度 + 间距平滑滚动；
- 按钮仅改变滚动位置，不改变 DOM 顺序。

### 5.10 产品筛选

- 点击筛选按钮后，不匹配的卡片添加 `is-hidden`；
- 匹配的卡片先移除再添加 `is-filtering`，重放入场动画（`filterIn`）；
- 数量文本同步更新。

### 5.11 快速查看弹窗

- 点击产品图片或“快速查看”打开；
- 弹窗从卡片数据读取图片、系列、名称、规格、描述、功率、防护等级与色温；
- 打开后锁定页面滚动，焦点移到关闭按钮；
- 点击背景、关闭按钮或按 `Esc` 关闭，焦点回到原触发元素。

### 5.12 搜索

- 点击页头搜索按钮打开全屏搜索层；
- 输入时实时匹配当前语言的搜索索引（标题 + 关键词）；
- 展示结果标题、类型与跳转链接；
- 空输入显示引导文案，无结果显示建议文案；
- `Esc`、关闭按钮关闭搜索。

### 5.13 移动菜单

- 汉堡按钮切换全屏菜单，`aria-expanded` 与 `aria-hidden` 同步；
- 打开时锁定页面滚动；
- 点击任意菜单链接或关闭按钮关闭；
- 菜单底部提供语言切换与联系方式。

---

## 6. 维护流程

### 6.1 修改西班牙语内容

1. 直接编辑根目录对应 HTML；
2. 如果新增或修改了可见文案，在 `i18n/*.json` 中添加或更新对应键；
3. 运行 `python3 tools/build_i18n.py --report`；
4. 检查 `/tmp/opencode/i18n-untranslated.txt`，确认剩余条目均为型号、单位或专有名词；
5. 在本地打开 `/`、`/en/`、`/zh/` 抽查页面。

### 6.2 修改翻译

- 只编辑 `i18n/*.json`，然后重新运行构建脚本；
- 不要直接编辑 `en/`、`zh/` 下的 HTML，它们会在下次构建时被覆盖；
- 中文翻译建议由母语者复核，尤其是法律、技术参数与安全相关表述。

### 6.3 新增页面

1. 在根目录创建西班牙语页面；
2. 在 `tools/build_i18n.py` 的 `PAGES` 列表中加入文件名；
3. 补充该页面的翻译词典（可新建 `i18n/<page>.json`）；
4. 运行构建脚本；
5. 检查生成页面中的语言切换器、`hreflang`、资源路径与内部链接。

### 6.4 样式与脚本版本

构建脚本会把 `main.js` 版本统一为 `?v=8`、`style.css` 版本统一为 `?v=7`。修改 `main.js` 或 `style.css` 后，如需强制刷新缓存，请同步调整脚本中的版本号常量。

### 6.5 部署注意事项

- 需要把根目录、`en/`、`zh/`、`assets/`、`i18n/`、`tools/` 一并部署；`i18n/` 与 `tools/` 不参与页面渲染，但建议保留以便后续构建。
- 服务器需支持目录默认页（`/en/` → `en/index.html`）。
- 若部署在子路径而非域名根目录，需同步修改 `tools/build_i18n.py` 中的 `SITE` 常量与检测脚本中的相对跳转目标。
- 自动检测依赖 `sessionStorage`；隐私模式下写入可能失败，脚本已用 `try/catch` 兜底，此时按浏览器语言单次检测。

---

## 7. 已知限制

- 翻译由人工维护的词典生成，新增西班牙语文案若未补词典，会在译文中保留西班牙语；构建报告的未翻译清单用于发现此类遗漏。
- 法律声明译文仅供参考，正式法律效力以西班牙语版本为准，建议上线前由法律顾问复核。
- 站内搜索为前端静态索引，不会索引产品详情正文之外的动态内容；新增文章或系列时需同步更新 `assets/js/i18n.js` 中的三种语言索引。
- 表单目前仅做前端校验与成功提示，未连接邮件或 CRM 服务。
- 语言检测在每个页面加载时执行；若本会话已选择语言，进入其他页面会自动跳转到该语言目录下的同名页面；未选择时直接访问深层链接会保持当前语言。
