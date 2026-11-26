# dsh-notebook 笔记记忆台 · 设计

日期：2026-11-26
状态：已与用户确认核心结构，待实现

## 目标

在 DSH 的 Web 界面里放一个「笔记」入口，按项目组织笔记；笔记可随时记、自动落盘、按需同步进长期记忆、按需由模型提炼成脑图。

## 用户流程

1. 左侧栏点「笔记」→ 主区打开笔记台。
2. 左列是项目列表（如「AI学习」「付款学习」）。新建项目、改名、删除。
3. 选中项目 → 右侧是卡片流：每张卡片是一块笔记面板，可新建、编辑、删除、拖动排序。
4. 点卡片 → 全屏编辑；停笔自动保存。
5. 每张卡片有「同步到记忆」按钮 → 弹确认框（列出将写入的全文）→ 确认后写入 `dsh-memory`。
6. 卡片有「脑图」按钮 → 用当前选定模型把整篇笔记提炼成树 → 打开脑图视图。

## 数据模型

落盘 `~/.dsh/profiles/<profile>/notebook/notebook.json`（路径取自 `ctx.profileContext.dir`，无则退回 `~/.dsh/notebook`）。

```json
{
  "version": 1,
  "projects": [
    { "id": "p_xxx", "name": "AI学习", "createdAt": 0, "order": 0 }
  ],
  "notes": [
    {
      "id": "n_xxx",
      "projectId": "p_xxx",
      "title": "笔记标题",
      "content": "正文",
      "createdAt": 0,
      "updatedAt": 0,
      "order": 0,
      "syncedAt": 0,
      "memoryId": "",
      "mindmap": { "tree": {}, "source": "ai|outline", "at": 0 }
    }
  ]
}
```

- 写盘：先写 `notebook.json.tmp` 再 `rename`；覆盖前把旧文件复制为 `notebook.json.bak`。
- 所有写操作串行（单进程 promise 队列）。

## 架构

一个 bundle，两个半区：

### Host 半区（index.js + host/）

- `inject: ['webServer', 'profileContext', 'connection']`
- 注册 exact route `POST /dsh-notebook`；handler 第一行 `if (!ctx.connection?.authorizeIndex?.(req, res)) return`。
- 响应格式与 dsh-memory 对齐：`{ ok: true, result }` / `{ ok: false, error }`。
- 动作：`state`、`project.create|rename|delete|reorder`、`note.create|save|delete|reorder`、`mindmap.generate`。
- `mindmap.generate` 调模型：`ctx.get('llm').prepareCall({provider, model, maxTokens, temperature, sessionId})`，provider/model 取自 `ctx.get('agentDefaultModel')?.currentSelection?.()`；收集 `text-delta`。失败或解析失败 → 回退本地大纲树，`source: 'outline'`。

### Client 半区（client.js）

- `inject: ['slots', 'locale']`
- `slots.inject('sidebar.panellist')` 注册入口（id `dsh-notebook`，order 5）
- `slots.inject('main')` 注册同名 key 面板
- 不写 `dsh.client.immediately`；不裸调 `slots.register`。
- 与 host 通信：`fetch('/dsh-notebook', { method:'POST', body: JSON.stringify({action,...}) })`。

## 记忆同步

- 客户端直接 `POST /dsh-memory`（同源请求，浏览器自带 cookie），动作 `memory.add`；笔记已有 `memoryId` 时用 `memory.update`。
- 写入内容格式：`【项目名】笔记标题\n\n正文`。
- 确认框展示完整待写入文本；取消不发请求。
- 成功：记录 `memoryId`、`syncedAt`，按钮变「已同步」；内容再改则按钮恢复为「同步更新」。

## 脑图

- 模型输出严格 JSON：`{"title": "...", "children": [{"title": "...", "children": []}]}`，深度 ≤ 3，节点 ≤ 30。
- 解析容忍 ```json 代码块包裹；结构非法则回退。
- 渲染：SVG 水平树，节点可折叠，滚轮缩放，拖拽平移。
- 缓存：结果存进 `note.mindmap`；笔记内容变了标记过期，点「重新生成」才重算。

## 错误处理

- host 路由：非法 JSON、未知 action、空项目名 → `{ ok:false, error }`，不抛 500。
- 数据文件损坏：读取失败时把坏文件改名为 `notebook.json.corrupt-<时间戳>`，以空结构继续，并在响应里带 `recovered: true`。
- 模型失败：脑图回退大纲，UI 提示「AI 提炼失败，已用大纲」。

## 不做（第一版）

跨设备同步、Markdown 预览、全文搜索、富文本、多面板混排（待办/图片）。

## 验证

1. 隔离 profile：`DSH_HOME=/tmp/dsh-notebook-dev` + `--from-default-profile web` 起 web，headless Chrome CDP 抓 console，确认面板渲染无报错。
2. host 路由：带 cookie 的 curl 打 `/dsh-notebook`，验证 state / 建项目 / 建笔记 / 保存 / 删除。
3. 脑图：隔离环境里手动触发，验证成功与回退两条路径。
4. 记忆同步：隔离 profile 不含 dsh-memory，标注「未验证」，装进真实 profile 后由用户实测。

## 验证记录（2026-11-26）

隔离环境：`DSH_HOME=/tmp/dsh-notebook-dev`，`--from-default-profile web --profile notes-dev`，headless Chrome + CDP。

| 项 | 结果 | 证据 |
|---|---|---|
| 插件加载 | 通过 | `__DSH_BOOT__` entries 含 `dsh-notebook`；页面注入 `style[data-dsh-notebook]` |
| 侧栏入口 + 面板 | 通过 | 点「笔记」后 `.nbt-root` 渲染，console 无报错 |
| 建项目 / 插笔记 / 自动保存 | 通过 | 卡片流出现「AI 学习路线」，状态「已保存」 |
| 数据落盘 | 通过 | `profiles/notes-dev/notebook/notebook.json`，同时生成 `.bak` |
| 脑图回退 | 通过 | 无模型时返回大纲树（10 节点），chip 显示「大纲模式」 |
| 同步确认框 | 通过 | 预览全文正确；隔离 profile 无 `dsh-memory`，写入返回 405，toast 显示失败原因 |

未验证：

- 真实 profile 里的记忆写入（需要 `@local/dsh-memory` + 用户点确认）。
- AI 提炼成功路径（隔离环境没配模型 key，只走了回退）。
- 多标签页同时打开时 `/dsh-notebook` 的 state 请求会挂起（单标签页正常）；未定位是 DSH 连接层还是插件问题，真实使用单窗口不受影响。
