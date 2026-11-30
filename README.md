# dsh-mnemo · 拾忆

DSH 侧栏里的笔记台：按项目记笔记，停笔自动保存，按篇同步进长期记忆（写入前要你确认），用当前模型把笔记提炼成脑图。

> 仓库与对外品牌名用 `dsh-mnemo · 拾忆`；`package.json` 的包名、内部路由 `/dsh-notebook` 和数据目录 `notebook/` 保持原值，避免已装实例和已有笔记断开。

## 结构

- `index.js` — Host 半区入口，注册 `POST /dsh-notebook` 路由（自己调 `ctx.connection.authorizeIndex` 鉴权）。
- `host/store.js` — 数据层：`<profile>/notebook/notebook.json`，原子写 + `.bak`，坏文件改名留档。
- `host/routes.js` — 动作分发：state / project.* / note.* / mindmap.generate。
- `host/mindmap.js` — 调当前模型提炼树；失败回退本地大纲。
- `client.js` — 浏览器半区：侧栏入口 + 主面板 + 编辑器 + 脑图 + 同步确认框。

## 数据

`~/.dsh/profiles/<profile>/notebook/notebook.json`

```json
{
  "version": 1,
  "projects": [{ "id": "p_x", "name": "AI学习", "createdAt": 0, "order": 0 }],
  "notes": [{ "id": "n_x", "projectId": "p_x", "title": "", "content": "", "mindmap": null }]
}
```

## 安装

```bash
dsh plugin add /Users/guan/Developer/notebook --profile desktop
```

装完刷新一次页面，左侧栏出现「笔记」图标。

## 同步进记忆

- 走 `POST /dsh-memory`（`@local/dsh-memory` 插件提供的路由），`memory.add` / `memory.update`。
- 需要该插件在同一个 profile 里启用。
- 每次同步都先弹确认框，展示将写入的全文。

## 边界

- 第一版不做跨设备同步、Markdown 预览、全文搜索、富文本。
- 脑图依赖当前选定的默认模型；没有模型或调用失败时用本地大纲。
