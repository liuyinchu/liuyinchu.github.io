# 内容编辑与维护指南

核对日期：2026-10-26。源码基线：`c1c3b96`。
本文说明当前内容入口与运行时合同；数量和版本均是本次快照，不能当作永久限制。
文档索引见 [README](README.md)，整体关系见 [架构说明](ARCHITECTURE.md)。

## 1. 先选择内容入口

普通内容优先修改 JSON 或 Markdown；新增路由、分类、固定导航或特殊交互才涉及 Vue。
下列路径相对于仓库根目录，浏览器路径不包含 `public`。

| 内容 | 可编辑数据源 | 页面 / 渲染入口 | 访问入口 |
| --- | --- | --- | --- |
| 随记元数据 | [articles.json](../public/articles.json) | [Space1](../src/pages/Space1.vue) | `/space1` |
| 随记正文 | `public/markdown/{id}.md` | [ArticleView](../src/pages/ArticleView.vue) | `/space1/{id}` |
| 人工精选 | [featured-articles.json](../public/featured-articles.json) | Space1 的精选栏 | `/space1` |
| 星穹文库 | 同一份 articles.json | [Space4](../src/pages/Space4.vue) | `/space4` |
| 说说 | [public/post-it/](../public/post-it/) 下每条一个 Markdown 文件 | [Talk](../src/pages/Talk.vue)、[TalkCard](../src/components/journal/TalkCard.vue)、[TalkTicker](../src/components/journal/TalkTicker.vue) | `/talk#post-{id}` |
| 资源旧页 | [resource.md](../public/markdown/pages/resource.md) | [Resource](../src/pages/Resource.vue) | `/resource` |
| 六类资源 | `public/resource/*.json` | [目录](../src/pages/ResourceDirectory.vue)、[分类详情](../src/components/ResourceDetailPage.vue) | `/rd` 及分类路径 |
| 代码与项目 | [code_proj.json](../public/code_proj.json) | [Code](../src/pages/Code.vue) | `/code` |
| 精选项目与 Portal 收藏册 | [featured-projects.json](../src/data/featured-projects.json) | [夜班印刷所](../src/pages/FeaturedProjects.vue) | `/featured-projects`、`/portal` |
| 网络邻居 | [friends.json](../public/friends.json) | [Space2](../src/pages/Space2.vue) | `/space2` |
| 通用说明页 | `public/markdown/pages/*.md` | Vue 薄壳 + MarkdownViewer | 由路由指定 |
| 版权说明 | [credit.md](../public/markdown/pages/credit.md) | [Credit](../src/pages/Credit.vue) | `/credit` |
| 关于介绍 | [AboutMe.vue](../src/pages/AboutMe.vue) 中的正文 | AboutMe | `/about/me` |
| Portal 搜索 / 链接 / 音乐 | `public/data/*.json`，见第 8 节 | [Portal](../src/pages/Portal.vue) | `/portal` |
| AI Frontier | `public/ai-frontier/` 与远端札记 | Frontier 专用页面与共享渲染器 | `/ai-frontier` |

AI Frontier 的数据、来源和发布限制单列在 [内容合同](ai-frontier-content.md)；不要用普通文章流程替代它。

## 2. 随记：元数据、正文与封面

### 新增文章

1. 在 `public/articles.json` 数组中增加一项，保留现有条目。
2. 创建同名正文 `public/markdown/{id}.md`。
3. 将封面放到已有静态图片目录，`image` 填浏览器可访问路径。
4. 如需人工精选，再编辑 `public/featured-articles.json`。
5. 验证列表、正文、星穹文库与 Portal 搜索。

元数据只需使用实际读取的字段：

```json
{
  "id": "example_note",
  "title": "一篇新的随记",
  "author": "作者名",
  "date": "2026-10-26",
  "desc": "用于文章卡片和搜索的简短说明。",
  "image": "/bg/article-covers/example_note.jpg"
}
```

`id` 是稳定身份，应唯一，并与 Markdown 文件名的大小写完全一致。
文章页将路由参数转成字符串，再在索引中匹配 `String(article.id)`。
建议沿用现有简单文件名，不把目录分隔符、查询参数或完整 URL 放进 ID。

正文路径由 ArticleView **固定生成**为 `/markdown/{id}.md`。
在 JSON 里增加 `file` 或 `src` 不能改变它；文章也不会因单独新增 Markdown 而自动进入索引。
修改 ID 意味着修改公开文章路径，需要同步正文文件名、精选引用和手写站内链接。

`date` 沿用 `YYYY-MM-DD`，便于时间航线按字符串排序和提取年份。
`desc` 是卡片与搜索摘要，不是从正文自动提取的首段。
`image` 同时供文章卡片和文章页背景使用；列表没有为错误封面提供内容作者可配置的替代字段。
正文不解析 front matter；标题、作者、日期来自 JSON，不从正文反向更新。

### 排序、分页与搜索

- Space1 保留 JSON 数组顺序，不按日期重新排序；需要置顶时调整条目位置。
- 每页固定 7 篇；过滤后再分页，输入搜索词会回到第一页。
- 搜索对 `title`、`desc`、`author`、`date` 做去首尾空格、忽略大小写的子串匹配。
- 搜索不读取 Markdown 正文，也不把 ID 作为 Space1 的搜索字段。
- 当前页的大卡片从该页文章中随机选择；它与人工精选栏是两套机制。
- Space4 读取同一份索引，搜索字段相同；时间航线按日期倒序并按年份分组。
- Space4 的星环 / 时间航线只是浏览视图，点击仍进入 `/space1/{id}`。

### 人工精选

`featured-articles.json` 是引用清单，不复制文章标题、封面或正文：

```json
[
  { "id": "example_note", "label": "阅读推荐" }
]
```

精选按清单顺序展示；标签为空时使用“精选”。
无法在文章索引中找到的 ID 会被过滤，不会显示独立占位卡。
新增文章不要求加入精选，也无需为 Space4 新增一份数据。

### 正文加载与增强排版

文章元数据有加载、未找到、错误和重试状态；正文随后交给 MarkdownViewer。
目录来自渲染后带 ID 的 h1–h3，阅读时间由原始 Markdown 计算。
正文请求失败与文章 ID 未被索引是两个不同故障，应分别检查索引和正文 URL。

文章默认使用原版排版；目录控件可切换 Enhanced。
偏好写入当前浏览器的 `article-typography`，切换后刷新页面。
只有 ArticleView 显式传入 `enhanced`；渲染器本身不读取这个偏好。
小屏目录可折叠；没有标题的文章仍保留排版切换入口。
[markdown-enhanced.css](../src/components/markdown-enhanced.css) 是文章专用样式，不应扩散到通用页或 Frontier。
内容作者不需要为 Enhanced 复制或改写正文。

## 3. 说说：在公共目录创建一个 Markdown 文件

在 [public/post-it/](../public/post-it/) 新建任意有意义的 `短名.md`，开头写标题和日期，随后直接写正文；无需数字前缀，也无需维护索引或修改 JS：

```markdown
---
title: "新的一条说说"
date: "2026-10-26"
---

先写一段能独立理解的文字，再展开正文。

## 可选的正文小标题

支持普通 Markdown、列表、代码块、表格和共享渲染器支持的富语法。
```

[vite-post-it.mjs](../scripts/vite-post-it.mjs) 递归扫描这个目录内的 `.md` / `.MD` 文件，
通过 `virtual:post-it` 生成条目；[postIt.js](../src/data/postIt.js) 向页面和轮播导出同一份 `postItEntries`。
开发服务会在新增、修改或删除文件后重新收录并刷新页面；正式站点仍通过正常 CI 构建、发布后更新，
直接把文件放入已发布的静态目录不会让浏览器动态生成新条目。

- 文件相对于 `public/post-it/` 的路径去掉末尾扩展名就是稳定 `id`；公开链接为 `/talk#post-{编码后的 id}`。重命名或移动到子目录会改变永久链接，已分享的链接也需相应更新。
- 条目按 `date` 对应的真实时间倒序；同一时刻按 `id` 字典序排列，文件名前缀不决定展示顺序。
- `title` 必须是非空标题，不需要在正文开头再写相同标题；正文里的二级标题只是卡内小标题。
- `date` 支持有效的 `YYYY-MM-DD`（按 Asia/Shanghai 当天零点，即 `+08:00` 排序）或带时区的 ISO 8601，例如 `2026-10-26T09:30:00+08:00` / `2026-10-26T01:30:00Z`。不带时区的时间、无效日期、缺少标题或日期的文件会跳过，并在开发/构建终端提示。
- frontmatter 支持这里展示的简单双引号、单引号或未引号标量；建议标题和日期加引号。这不是完整 YAML 解析器，不支持嵌套对象或多行字段；额外简单字段不会成为正文。
- 迁移的 27 条最初采用旧标题在 Git 中首次出现的日期作为推断收录日，并非原写作时间或事件发生日；可按实际记录校正 `date`，更新后顺序会随之变化。

Talk 保留页面横幅，按标题和全文搜索，展示数量与无匹配状态；清除搜索恢复全部条目。
在非输入状态按 `/` 聚焦搜索；搜索框内按 Escape 先清空，再按一次离开搜索。
正文由 TalkCard 复用 MarkdownViewer 的 `embed` 模式；卡片的排版与横滚样式局限在说说内。
桌面、平板、手机分别为三列、两列和一列瀑布流，长代码和表格在卡内横向滚动。
卡片标题及脚注的 DOM 锚点带条目前缀，避免不同卡片里的同名标题或脚注互相跳转。

Space1 的 TalkTicker 直接使用同一份条目列表，摘要取首个可读段落并清理 Markdown 标记；
图片、围栏代码、脚注标识和组件声明不会直接成为摘要，最长 160 个 Unicode 字符（含省略号）。
每条轮播与卡片标题进入对应永久链接；卡片提供复制按钮，浏览器拒绝剪贴板时显示可全选的手动复制链接。
长列表滚动后可用“返回说说列表顶部”回到列表标题并继续键盘操作。
旧路径 `/space1/post_it` 继续跳转到 `/talk`；旧的单文件 `public/markdown/post_it.md` 已由独立条目替代。

## 4. 资源：旧说明页与结构化目录并行

两条路径内容独立，不会互相生成：

- `/resource` 使用 `public/markdown/pages/resource.md` 与共享 MarkdownViewer，保留旧版长说明页。
- `/rd` 汇总六份 JSON；分类薄壳复用 ResourceDetailPage。

| JSON | 分类入口 | 薄壳 |
| --- | --- | --- |
| `literature.json` | `/rliterature` | ResourceLiterature.vue |
| `programming.json` | `/rprogramming` | ResourceProgramming.vue |
| `computer.json` | `/rcomputer` | ResourceComputer.vue |
| `materials.json` | `/rmaterials` | ResourceMaterials.vue |
| `tools.json` | `/rtools` | ResourceTools.vue |
| `files.json` | `/rfiles` | ResourceFiles.vue |

各文件位于 `public/resource/`，根结构都是数组：

```json
[
  {
    "idx": 1,
    "name": "资源名称",
    "url": "https://example.com",
    "intro": "主要说明，支持 **Markdown**。",
    "add": null
  }
]
```

`idx` 用于数值升序和条目身份，显示时补至两位；同一分类内应唯一。
`url` 为空时不显示 Open 链接；`add` 可为 `null` 或补充说明字符串。
JSON 字符串中的换行需写作 `\n`，不要直接插入未转义换行。

ResourceDetailPage 自己创建 `MarkdownIt({ html: true, breaks: true, linkify: true })`。
`intro` / `add` 支持普通 Markdown 与 HTML，单个换行也会换行。
这里没有挂载共享渲染器的富组件、脚注扩展、MathJax、Mermaid 或代码复制流程。
需要这些复杂排版时，应放到普通 Markdown 页面并从资源条目链接过去。

目录页搜索只匹配资源名称；分类页搜索名称、主要说明、补充说明和 URL。
两者都按数值 `idx` 排序；目录搜索结果有 URL 才能打开外链。
现有六类中增删条目不需要改 Vue。
新增分类则要同步目录的 `categoryConfig`、详情导航、分类薄壳、路由和 Portal 的 `resourceSearchSources`。

## 5. 项目与网络邻居

### 代码与项目

编辑 [code_proj.json](../public/code_proj.json) 数组：

```json
{
  "name": "项目名称",
  "desc": "项目用途与当前状态。",
  "homepage": "/cli-tools",
  "repo": "https://github.com/example/project",
  "category": "code"
}
```

栏目按 `code`、`project`、`toy` 匹配分类，分别对应代码、项目、巧思；搜索匹配名称和说明。
`homepage` 可以是站内路径或外部 URL；`repo` 是仓库链接，任一为空就不显示对应按钮。
项目卡片不会由 JSON 创建新的 Vue 路由，站内主页必须已注册。
Portal 优先使用 homepage，缺少时使用 repo；两者都为空的项目不会加入 Portal 项目搜索。

### 精选项目与 Portal 印样收藏册

在 [featured-projects.json](../src/data/featured-projects.json) 中增删或排列对象，展厅和 Portal 收藏册使用相同顺序。每个对象填写稳定且唯一的 `id`、显示名称 `name`、简介 `description`、项目页 `homepage` 和源码地址 `repo`。站内项目页使用以 `/` 开头的路径，独立站和源码使用完整的 HTTPS 地址。

`category` 提供分类，`tags` 是可检索的关键词数组。自定义封面放进 [public/featured](../public/featured/) 并将 `cover` 设为 `/featured/文件名.jpg`。适合使用主体居中的竖幅图，目录也会对其作横向裁切。省略封面时会自动生成印样，省略分类时归入「其他」。选中作品后可直接分享地址，例如 `/featured-projects?project=avis6-3d`。

### GitHub 贡献面板

`/code` 的贡献面板与项目清单独立维护。界面及取数在 [GitHubContributions.vue](../src/components/code/GitHubContributions.vue)，日期归一、统计和按周排布在 [githubContributions.mjs](../src/utils/githubContributions.mjs)。账号配置当前为 `pifuyuini`（2023 年起）和 `liuyinchu`（2025 年起），默认前者；新增账号时同时核对可选年份的起点。

面板在浏览器中请求 [github-contributions-api](https://github.com/grubersjoe/github-contributions-api) 的公开接口，支持近一年及指定年份，不需要前端令牌、手工 SVG、构建快照或新后端。它是第三方服务，数据来自 GitHub 公开贡献记录；服务自身缓存约一小时，GitHub 的记录另可能存在延迟。不能把这些数据标成实时提交次数或编码时长。

四项统计均以所选期间内逐日记录为依据：贡献总量、活跃天数、区间最长连续天数、该期间最近活跃日期。贡献包含提交、Pull Request、Issue 等活动；私有贡献仅反映账号主动公开的匿名数量。图上日期使用接口的 ISO 日期，避免时区转换造成日期移位。

客户端按账号和期间缓存成功结果一小时；页面显示实际获取时间。请求失败时，已有记录明确标为缓存数据，没有记录则显示失败与重试入口。切换账号或年份会取消旧请求，并防止晚到结果覆盖当前选择。手动重试重新取数，仍受第三方服务的缓存与可用性影响。

热图支持悬停、点按和方向键查看，只有一个格子进入 Tab 顺序；手机仅在日历容器内横向滚动。日格保留局部小尺寸，不继承全站触控按钮的最小高度，防止格子重叠。代码页卡片聚光和轻微倾斜只更新当前鼠标所在卡片，按动画帧合并写入，移出后回弹；减少动态效果时关闭该逻辑与位移动画。

分类和账号的选中背景采用共享滑块。分类筛选时卡片按新位置重排，退场项冻结当前尺寸并退出焦点顺序；结果容器只在过渡期间使用实测高度，完成、中断或视口变化后恢复自然高度。设计取向参考 [Apple Motion 指南](https://developer.apple.com/design/human-interface-guidelines/motion)：反馈紧贴操作、短而明确，连续操作可接续，不要求用户等动画结束。

代码页的背景纹理限定在页面自身，底部渐隐随实际内容末端移动，底色逐渐融入全站背景；页脚保持原实现。项目增加或筛选变短时，页面高度由内容自然撑开，不需要维护固定页面高度或手工移动渐变位置。

修改后运行贡献模型单测与 `tests/e2e/code.spec.js`，并核对真实服务、双账号/年份切换、缓存失败、键盘、窄屏触控及正常/减少动态两种偏好。

### 网络邻居

编辑 [friends.json](../public/friends.json) 数组，顺序即显示顺序：

```json
{
  "name": "站点名称",
  "link": "https://example.com",
  "desc": "一句简短说明"
}
```

FriendCard 用 `new URL(link)` 获取域名，因此应填写完整有效的绝对 URL。
图标由域名服务与回退逻辑获取，没有读取作者自填头像字段。
项目与友链增删通常会自动进入 Portal 的动态索引。
固定页脚分组不会自动更新；需要常驻入口时手改 [Footer.vue](../src/components/Footer.vue) 的 `footerColumns`。
新增站内页面还应按第 8 节维护手工搜索别名与备用入口。

## 6. 通用 Markdown 页面与共享渲染合同

使用“一份 Vue 薄壳 + 一份 Markdown”，可参考 [Credit](../src/pages/Credit.vue)。
正文放到 `public/markdown/pages/example.md`，页面组件示例：

```vue
<script setup>
import MarkdownViewer from '../components/MarkdownViewer.vue'
</script>

<template>
  <main class="markdown-project-page">
    <MarkdownViewer
      src="/markdown/pages/example.md"
      variant="page"
      use-c-j-k
    />
  </main>
</template>
```

然后在 [router/index.js](../src/router/index.js) 导入组件并注册访问路径。
无需为了普通正文复制渲染器；布局、页眉或目录容器仍由 Vue 页面决定。
[BlockMarkdown](../src/components/common/BlockMarkdown.vue) 是兼容包装，内部以 `variant="embed"` 调用同一渲染器。

[MarkdownViewer](../src/components/MarkdownViewer.vue) 的属性与事件：

| 合同 | 当前行为 |
| --- | --- |
| `src` | 运行时请求 Markdown URL |
| `content` | 非空字符串时优先于 src；空字符串不会覆盖非空 src |
| `variant` | 默认 article；page、embed 调整容器布局，frontier 由 Frontier 包装层配色 |
| `useCJK` | Vue 模板写作 `use-c-j-k`，启用正文 CJK 字体类 |
| `enhanced` | 只在 variant 为 article 时启用文章增强样式 |
| `toc-generated` | 返回渲染后 h1–h3 的 level、text、id；页面自行决定是否显示目录 |
| `markdown-loaded` | 返回原始正文，用于阅读时间等页面逻辑 |

普通链接、表格、引用、任务列表、HTML、标题锚点和代码高亮由共享链路处理。
HTTP(S) Markdown 外链增加新窗口和 `noopener noreferrer`；原始 HTML 链接需作者自己写对应属性。
Markdown 图片会生成图注，图注取自 alt；链接包裹的图片也有专门布局。
代码语言有 highlight.js 支持时高亮，否则按普通文本显示；复制按钮有剪贴板与选择文本回退。
页面不从 front matter 生成路由、元数据或标题。

### 正文图片预览

普通 Markdown 图片和正文中的原始 HTML `<img>` 支持点击放大；图库、分栏和说说正文使用同一交互。页眉、封面、头像及链接卡、按钮内部的装饰图片不参与预览。无需给已有图片逐条添加属性。

预览以当前这一份正文的图片为一组，支持前后切换、缩放和拖动；键盘可用左右方向键切图、Esc 关闭，关闭后恢复原阅读位置与焦点。手机可使用触控操作。图片的 alt/title 用作说明，建议填写简洁且有意义的描述。

正文链接包图的普通点击打开预览；Ctrl/Cmd 等修改键点击、中键仍遵循原链接行为。预览保留链接包图的原链接入口；工具栏不再提供单独打开原图的功能，也不会把任意链接目标推测为高清图。浏览器的减少动态效果偏好会被尊重。

共享 `MarkdownViewer` 与资源详情页的 Markdown 正文都接入这一能力，页面主体或全站图片不应自行批量绑定预览。验证时需分别检查普通 Markdown 图、原始 HTML 图、图库、链接包图和资源正文；单纯通过富组件解析检查不能证明预览交互已通过。

### 富组件

完整演示见站内 `/markdown-components`，源手册见 [markdown-components.md](../public/markdown/pages/markdown-components.md)。
语法实现位于 [markdownComponents.js](../src/utils/markdownComponents.js)。

- 行内：`:name[内容]{属性}`，支持 alert、blur、tip、badge、mark、progress。
- 块级：`::name{属性}` 起始，单独一行 `::` 结束。
- 兼容 `:alert` 开头、`::` 结束；嵌套建议内层增加冒号并使用匹配的结束标记。
- 块级支持 alert、blur、chat、folding、timeline、steps、gallery、columns、link-card、stream-button。
- 代码围栏中的组件示例不会展开；未知组件名不会自动变成 Vue 组件。
- 脚注支持 `[^id]` 引用与 `[^id]: 说明` 定义，可多次引用并返回正文。

```markdown
::alert{type="info" title="维护说明"}
普通 Markdown 可放在组件正文中。
::

::folding{title="详细步骤"}
:::steps
{准备}
先编辑数据源。
{核对}
再打开实际访问路径。
:::
::

::link-card{title="阅读随记" eyebrow="JOTTINGS" href="/space1"}
查看已有文章。
::
```

alert 的类型为 note、info、tip、success、question、warning、danger。
folding 用 title / summary 与 open；blur 用 label；tip 用 tip / text。
badge 的 tone 支持 accent、info、success、warning、danger、muted。
progress 内容按数值限制在 0–100，label 提供说明。
timeline / steps 用独立 `{标签}` 行划分项目；chat 用 `{.名字}`、`{名字}`、`{:系统提示}` 区分消息。
gallery / columns 用 columns（或 cols）配置 2–4 列，窄屏收拢；columns 以标题划分内容区。
link-card / stream-button 使用 title、eyebrow、href，正文作为说明。
两者的 href 只接受 HTTP(S)、mailto、单斜杠站内根路径或锚点；其他相对写法会退回 `#`。

### 公式与 Mermaid

公式优先使用 `$...$`、`$$...$$`。MathJax 配置也列出 `\(...\)`、`\[...\]`，
但当前自动排版入口先检查正文是否含美元符，不能假定只有反斜杠分隔符就一定触发加载。
MathJax 3 从 jsDelivr 运行时加载，启用 ams、autoload、physics 与 lazy；加载依赖浏览器网络。

Mermaid 使用语言为 `mermaid` 的代码围栏，模块按需导入，当前初始化为 dark 主题、loose 安全级别。
语法错误会在图容器中显示失败信息，不会自动修复图。
Frontier 复用该渲染链路，因此内容作者仍应实际核对公式和图在浅色页面中的可读性。

### 路径与链接

静态文件 `public/fig/example.png` 的浏览器地址为 `/fig/example.png`，不写 `/public/...`。
站内跳转使用实际路由，如 `/space1/example_note`；源码文件路径不是浏览器页面路径。
共享渲染器没有以 Markdown 的 src URL 重写相对链接或图片：`./image.png` 由浏览器按当前页面 URL 解析。
因此站内静态资源使用根路径；远端札记的来源和图片使用完整 HTTPS URL。
标题自动 ID 可能受重复标题、文字和插件规则影响，发布前点击真实锚点核对，不只凭标题猜写。
docs 中的维护文档链接则使用相对文件路径，例如 `[架构](ARCHITECTURE.md)`。

## 7. 关于与固定导航

[About](../src/pages/About.vue) 是介绍中枢；[AboutMe](../src/pages/AboutMe.vue) 直接保存介绍正文与布局。
修改昵称、建站原因、兴趣、介绍段落和技术描述，应编辑 AboutMe.vue，而不是寻找不存在的介绍 Markdown。
版权说明另由 `public/markdown/pages/credit.md` 维护。
`/about/site`、`/about/self` 是保留 query / hash 的客户端跳转，统一进入 `/about/me`。
已移除的 `/research`、`/academic` 没有恢复入口，继续由全站 404 处理。
新增或调整固定入口时同步路由、Footer 和 Portal；不能仅改可见标题而留下旧地址。

### 页脚精选项目

页脚入口由 [Footer.vue](../src/components/Footer.vue) 的 `footerColumns` 手工维护，不会随项目目录自动改变。
当前“代码与项目”精选音乐机关盒、星间 · Stellar Field、AI Frontier、precision-physkit 和 TZBox。
替换精选时核对站内路由、标签长度和手机列宽；项目目录仍由 `public/code_proj.json` 独立维护。

### 会客厅运行计时

[Space3.vue](../src/pages/Space3.vue) 的 `SITE_STARTED_AT` 固定采用当前主分支最早提交 `7daa6f3` 的时间：
`2025-04-03T19:46:58+00:00`，即北京时间 `2025-04-04 03:46:58`。这是用户选定的计时起点。
运行时长显示在会客厅引用文字下方，每秒用当前时钟与该起点重新计算；回到前台会即时刷新，离开页面清理定时器。
如需更改起点，修改该 ISO 常量并保留明确时区，同时核对时间提示及 `tests/e2e/lounge-uptime.spec.js` 的时钟样例。

## 8. Portal：搜索、Launchpad 与音乐

| 数据源 / 代码 | 维护内容 |
| --- | --- |
| [search-index.json](../public/data/search-index.json) | 手工入口、别名、关键词与排序权重 |
| [portal-dock.json](../public/data/portal-dock.json) | Launchpad 的分组链接，文件名不代表顶部 Dock 小应用注册表 |
| [portal-music.json](../public/data/portal-music.json) | 音乐曲目、音频地址与封面 |
| [portal/apps.js](../src/portal/apps.js) | 顶部 Dock 小应用组件、图标、窗口尺寸与 props |
| Portal.vue | quickLinks、默认 / 备用搜索条目、资源分类搜索源等 |

搜索加载时合并备用条目、手工索引、文章、项目、友链和六类资源；不抓取 Markdown 全文。
空搜索显示默认核心入口；多个搜索词要求每个词都命中，按权重排序后最多显示 12 项。
手工条目可写 name、path、category、hint、keywords、rank；外链可写 external。
同一规范化名称与路径去重，先出现的备用条目优先；同名同路径的静态项不会覆盖备用关键词。
需要为核心入口修改关键词时，应同时核对 Portal.vue 的备用项。

Launchpad 示例：

```json
{ "name": "Tools", "color": "#94e2d5", "links": [
  { "name": "示例工具", "url": "https://example.com" }
] }
```

音乐示例：

```json
{ "name": "曲名", "artist": "作者", "url": "/music/example.m4a", "cover": "/music/cover/example.jpg" }
```

两份配置根结构均为数组。核对音频和封面真实存在；JSON 不会自动下载媒体。
Portal 先加载音乐和链接分组，再加载搜索索引；排查搜索缺失时也应检查这两份配置是否请求成功。
动态内容通常无需手工重建搜索索引；新特殊页面、别名和固定入口仍需同步手工配置。

## 9. 发布内容的最小核对

1. 检查 JSON 语法、数组结构和实际字段；不要把只写在文档里的新字段当成功能。
2. 核对文章 ID、正文文件名、封面路径、精选引用、资源 idx 与站内路由。
3. 在实际页面检查目录、图片、公式、Mermaid、代码复制、富组件和外链。
4. 检查搜索范围、分页、空结果与加载错误；桌面和窄屏各看一次。
5. 有固定入口变动时同步 Footer、Portal 备用项和手工索引。
6. 按 [开发与发布](DEVELOPMENT_AND_DEPLOYMENT.md) 选择必要的内容检查、构建和相关 E2E，并记录实际结果。

这份指南基于源码和少量正文样本核对，不能替代浏览器验收或证明外部链接持续可用。
项目背景见 [PROJECT_CONTEXT](PROJECT_CONTEXT.md)，交互行为见 [INTERACTIVE_FEATURES](INTERACTIVE_FEATURES.md)，已确认限制与待验证问题见 [KNOWN_ISSUES](KNOWN_ISSUES.md)。
