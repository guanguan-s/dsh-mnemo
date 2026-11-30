window.__ModuleLoader__.load({
  id: 'dsh-notebook',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useMemo, useRef, useCallback } = React

    const NS = 'dsh-notebook'
    const PANEL_ID = 'dsh-notebook'
    const ROUTE = '/dsh-notebook'
    const MEMORY_ROUTE = '/dsh-memory'

    const zh = {
      nav: '拾忆',
      title: '拾忆',
      subtitle: '按项目记笔记。停笔即保存，需要时再同步进记忆或提炼成脑图。',
      projects: '项目',
      newProject: '新建项目',
      projectName: '项目名',
      addProject: '添加',
      emptyProjects: '还没有项目。先建一个，比如「AI学习」。',
      notesCount: '{count} 篇',
      emptyProject: '这个项目还是空的，点下面的按钮插入第一块笔记面板。',
      pickNote: '从左边选一篇，或者点下面新建一篇。',
      insertPanel: '插入笔记面板',
      edit: '编辑',
      mindmap: '脑图',
      sync: '同步到记忆',
      syncUpdate: '更新记忆',
      synced: '已同步',
      delete: '删除',
      rename: '重命名',
      removeProject: '删除项目',
      back: '返回',
      save: '保存',
      saved: '已保存',
      saving: '保存中…',
      unsaved: '未保存',
      titlePlaceholder: '笔记标题',
      contentPlaceholder: '写点什么⋯⋯\n\n停笔自动保存。',
      confirmSyncTitle: '确认写入记忆',
      confirmSyncHint: '下面这段会写进长期记忆，确认后才会写入。',
      confirm: '确认写入',
      cancel: '取消',
      syncing: '写入中…',
      syncDone: '已写入记忆',
      syncFailed: '写入失败：{message}',
      confirmDeleteNote: '删除这篇笔记？',
      confirmDeleteProject: '删除项目「{name}」和里面 {count} 篇笔记？',
      confirmYes: '删除',
      generating: '正在提炼…',
      mindmapEmpty: '这篇笔记还是空的，先写点内容。',
      mindmapHint: '由当前模型提炼；失败时自动用大纲。',
      regenerate: '重新生成',
      outlineBadge: '大纲模式',
      aiBadge: 'AI 提炼',
      staleBadge: '内容已更新，脑图可能过期',
      loading: '正在读取笔记…',
      loadFailed: '读取失败：{message}',
      savedAt: '更新于 {time}',
      justNow: '刚刚',
      minutesAgo: '{count} 分钟前',
      hoursAgo: '{count} 小时前',
      daysAgo: '{count} 天前',
      noTitle: '无标题',
      collapse: '收起',
      expand: '展开',
      recovered: '上次的数据文件损坏，已备份并以空数据启动。',
    }

    const en = {
      nav: 'Notes',
      title: 'Notebook',
      subtitle: 'Notes by project. Saved as you type; sync into memory or distill a mind map when you want.',
      projects: 'Projects',
      newProject: 'New project',
      projectName: 'Project name',
      addProject: 'Add',
      emptyProjects: 'No projects yet. Create one, e.g. "AI study".',
      notesCount: '{count} notes',
      emptyProject: 'This project is empty. Insert the first note panel below.',
      pickNote: 'Pick a note on the left, or create one below.',
      insertPanel: 'Insert note panel',
      edit: 'Edit',
      mindmap: 'Mind map',
      sync: 'Sync to memory',
      syncUpdate: 'Update memory',
      synced: 'Synced',
      delete: 'Delete',
      rename: 'Rename',
      removeProject: 'Delete project',
      back: 'Back',
      save: 'Save',
      saved: 'Saved',
      saving: 'Saving…',
      unsaved: 'Unsaved',
      titlePlaceholder: 'Note title',
      contentPlaceholder: 'Write something⋯⋯\n\nSaved as you type.',
      confirmSyncTitle: 'Write into memory',
      confirmSyncHint: 'This exact text will be written into long-term memory once you confirm.',
      confirm: 'Write',
      cancel: 'Cancel',
      syncing: 'Writing…',
      syncDone: 'Written into memory',
      syncFailed: 'Write failed: {message}',
      confirmDeleteNote: 'Delete this note?',
      confirmDeleteProject: 'Delete project "{name}" and its {count} notes?',
      confirmYes: 'Delete',
      generating: 'Distilling…',
      mindmapEmpty: 'This note is empty. Write something first.',
      mindmapHint: 'Distilled by the current model; falls back to the outline.',
      regenerate: 'Regenerate',
      outlineBadge: 'Outline',
      aiBadge: 'AI distilled',
      staleBadge: 'Content changed — the map may be stale',
      loading: 'Reading notes…',
      loadFailed: 'Read failed: {message}',
      savedAt: 'Updated {time}',
      justNow: 'just now',
      minutesAgo: '{count}m ago',
      hoursAgo: '{count}h ago',
      daysAgo: '{count}d ago',
      noTitle: 'Untitled',
      collapse: 'Collapse',
      expand: 'Expand',
      recovered: 'The data file was damaged last time; it was backed up and the notebook started empty.',
    }

    const CSS = `
.nbt-root{position:relative;box-sizing:border-box;width:100%;height:100%;min-height:0;display:flex;flex-direction:column;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);
--nbt-accent:#5B7FA6;
--nbt-accent-soft:color-mix(in srgb,#5B7FA6 12%,var(--dsw-alias-bg-base));
--nbt-accent-ink:color-mix(in srgb,#4E6F94 74%,var(--dsw-alias-label-primary));
--nbt-green-soft:color-mix(in srgb,#6E9B7A 14%,var(--dsw-alias-bg-base));
--nbt-green-ink:color-mix(in srgb,#4F7A5C 76%,var(--dsw-alias-label-primary));
--nbt-purple-soft:color-mix(in srgb,#8B7FB8 13%,var(--dsw-alias-bg-base));
--nbt-purple-ink:color-mix(in srgb,#6F639E 76%,var(--dsw-alias-label-primary));
--nbt-amber-soft:color-mix(in srgb,#B89040 14%,var(--dsw-alias-bg-base));
--nbt-amber-ink:color-mix(in srgb,#8F6C28 78%,var(--dsw-alias-label-primary));
--nbt-danger-soft:color-mix(in srgb,#C07070 11%,var(--dsw-alias-bg-base));
--nbt-danger-ink:color-mix(in srgb,#A85C5C 78%,var(--dsw-alias-label-primary));
--nbt-card:color-mix(in srgb,#FFFFFF 16%,var(--dsw-alias-bg-base));
--nbt-line:color-mix(in srgb,var(--dsw-alias-label-primary) 11%,transparent);
--nbt-hover:color-mix(in srgb,var(--dsw-alias-label-primary) 5%,transparent);
--nbt-rail-bg:color-mix(in srgb,var(--dsw-alias-label-primary) 3.5%,var(--dsw-alias-bg-base));
--nbt-ink-soft:color-mix(in srgb,var(--dsw-alias-label-primary) 58%,transparent);
--nbt-chip-bg:color-mix(in srgb,var(--dsw-alias-label-primary) 5%,var(--dsw-alias-bg-base))}
.nbt-head{flex:none;display:flex;align-items:flex-start;gap:14px;padding:calc(24px + var(--dsh-frame-top-clearance,0px)) max(24px,4vw) 16px}
.nbt-mark{flex:none;display:grid;place-items:center;width:38px;height:38px;border-radius:12px;color:var(--nbt-accent-ink);background:var(--nbt-accent-soft)}
.nbt-headText{flex:1;min-width:0}
.nbt-title{margin:0;font-size:21px;line-height:28px;font-weight:600;letter-spacing:-.01em}
.nbt-subtitle{margin:5px 0 0;font-size:12.5px;line-height:1.55;color:var(--dsw-alias-label-secondary)}
.nbt-body{flex:1;min-height:0;display:flex;border-top:1px solid var(--dsw-alias-border-l1)}
.nbt-rail{flex:none;width:200px;box-sizing:border-box;display:flex;flex-direction:column;min-height:0;border-right:1px solid var(--nbt-line);background:var(--nbt-rail-bg)}
.nbt-railHead{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px 14px 8px;font-size:11.5px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--dsw-alias-label-secondary)}
.nbt-railList{flex:1;min-height:0;overflow:auto;padding:2px 8px 10px}
.nbt-project{display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;padding:8px 10px;margin:2px 0;border:0;border-radius:8px;background:transparent;color:inherit;font:inherit;font-size:13px;line-height:1.3;text-align:left;cursor:pointer}
.nbt-project:hover{background:var(--dsw-alias-bg-layer-2)}
.nbt-project[data-active="true"]{background:var(--nbt-accent-soft);color:var(--nbt-accent-ink);font-weight:600}
.nbt-projectName{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nbt-projectCount{flex:none;font-size:11px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.nbt-project[data-active="true"] .nbt-projectCount{color:inherit;opacity:.75}
.nbt-railFoot{flex:none;display:flex;gap:6px;padding:10px 10px 12px;border-top:1px solid var(--dsw-alias-border-l1)}
.nbt-input{flex:1;min-width:0;height:30px;box-sizing:border-box;padding:0 9px;border:1px solid var(--dsw-alias-border-l2);border-radius:7px;background:var(--dsw-alias-bg-base);color:inherit;font:inherit;font-size:12.5px;outline:none}
.nbt-input:focus{border-color:var(--dsw-alias-brand-primary)}
.nbt-list{flex:none;width:224px;box-sizing:border-box;display:flex;flex-direction:column;min-height:0;border-right:1px solid var(--nbt-line);background:var(--nbt-rail-bg)}
.nbt-listHead{flex:none;display:flex;align-items:center;gap:6px;padding:10px 10px 8px;border-bottom:1px solid var(--nbt-line)}
.nbt-listTitle{flex:1;min-width:0;font-size:12.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nbt-listBody{flex:1;min-height:0;overflow:auto;padding:6px 8px}
.nbt-noteItem{display:block;width:100%;box-sizing:border-box;padding:9px 10px;margin:2px 0;border:0;border-radius:9px;background:transparent;color:inherit;text-align:left;font:inherit;cursor:pointer;transition:background-color .12s}
.nbt-noteItem:hover{background:var(--nbt-hover)}
.nbt-noteItem[data-active="true"]{background:var(--nbt-accent-soft);color:var(--nbt-accent-ink)}
.nbt-noteTitle{display:block;font-size:13px;line-height:1.45;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nbt-noteMeta{display:block;margin-top:2px;font-size:10.5px;color:var(--nbt-ink-soft)}
.nbt-listFoot{flex:none;padding:8px 10px 12px;border-top:1px solid var(--nbt-line)}
.nbt-editorPane{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;background:var(--dsw-alias-bg-base)}
.nbt-editorHead{flex:none;display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:9px 18px;border-bottom:1px solid var(--nbt-line);min-height:48px;box-sizing:border-box}
.nbt-editorActions{flex:none;display:flex;align-items:center;gap:6px}
.nbt-editorBody{flex:1;min-height:0;display:flex;flex-direction:column;padding:18px max(20px,2.6vw) 12px;box-sizing:border-box;width:100%;max-width:1080px;margin:0 auto}
.nbt-editorFoot{flex:none;display:flex;align-items:center;gap:8px;padding:8px 18px;border-top:1px solid var(--nbt-line);font-size:11px;color:var(--nbt-ink-soft)}
.nbt-main{flex:1;min-width:0;min-height:0;overflow:auto;padding:20px max(20px,3vw) 40px}
.nbt-mainInner{max-width:1080px;margin:0 auto}
.nbt-projectHead{display:flex;align-items:center;gap:10px;margin:2px 0 16px}
.nbt-projectTitle{margin:0;font-size:18px;line-height:26px;font-weight:600;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nbt-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;height:28px;padding:0 11px;border:1px solid var(--nbt-line);border-radius:8px;background:transparent;color:var(--nbt-ink-soft);font:inherit;font-size:12px;line-height:1;cursor:pointer;white-space:nowrap;transition:background-color .12s,color .12s,border-color .12s}
.nbt-btn:hover:not(:disabled){background:var(--nbt-hover);color:var(--dsw-alias-label-primary)}
.nbt-btn:disabled{opacity:.45;cursor:default}
.nbt-btn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.nbt-btnSync{border-color:color-mix(in srgb,#6E9B7A 30%,transparent);background:var(--nbt-green-soft);color:var(--nbt-green-ink)}
.nbt-btnSync:hover:not(:disabled){background:color-mix(in srgb,#6E9B7A 20%,var(--dsw-alias-bg-base));color:var(--nbt-green-ink)}
.nbt-btnSynced{border-color:color-mix(in srgb,#6E9B7A 28%,transparent);background:transparent;color:var(--nbt-green-ink)}
.nbt-btnMap{border-color:color-mix(in srgb,#8B7FB8 30%,transparent);background:var(--nbt-purple-soft);color:var(--nbt-purple-ink)}
.nbt-btnMap:hover:not(:disabled){background:color-mix(in srgb,#8B7FB8 19%,var(--dsw-alias-bg-base));color:var(--nbt-purple-ink)}
.nbt-btnPrimary{border-color:color-mix(in srgb,var(--nbt-accent) 26%,transparent);background:var(--nbt-accent-soft);color:var(--nbt-accent-ink)}
.nbt-btnPrimary:hover:not(:disabled){background:color-mix(in srgb,var(--nbt-accent) 20%,var(--dsw-alias-bg-base));color:var(--nbt-accent-ink)}
.nbt-btnDanger{border-color:color-mix(in srgb,#C07070 34%,transparent);color:var(--nbt-danger-ink)}
.nbt-btnGhost{border-color:transparent;background:transparent}
.nbt-cards{display:flex;flex-direction:column;gap:12px}
.nbt-card{position:relative;display:flex;flex-direction:column;gap:8px;padding:16px 18px;border:1px solid var(--nbt-line);border-radius:14px;background:var(--nbt-card);box-shadow:0 1px 2px rgba(60,70,90,.04);transition:border-color .14s,box-shadow .14s}
.nbt-card:hover{border-color:color-mix(in srgb,var(--nbt-accent) 42%,var(--nbt-line));box-shadow:0 6px 18px rgba(91,127,166,.10)}
.nbt-cardHead{display:flex;align-items:flex-start;gap:10px}
.nbt-cardTitle{margin:0;flex:1;min-width:0;font-size:14.5px;line-height:1.45;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer}
.nbt-cardTitle:hover{color:var(--dsw-alias-brand-primary)}
.nbt-cardText{margin:0;font-size:12.5px;line-height:1.6;color:var(--dsw-alias-label-secondary);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;white-space:pre-wrap;word-break:break-word}
.nbt-cardMeta{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:11px;color:var(--dsw-alias-label-secondary)}
.nbt-chip{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;border:1px solid var(--nbt-line);background:var(--nbt-chip-bg);font-size:10.5px;line-height:1.4;color:var(--nbt-ink-soft);white-space:nowrap}
.nbt-chipOn{border-color:color-mix(in srgb,#6E9B7A 32%,transparent);background:var(--nbt-green-soft);color:var(--nbt-green-ink)}
.nbt-chipWarn{border-color:color-mix(in srgb,#B89040 32%,transparent);background:var(--nbt-amber-soft);color:var(--nbt-amber-ink)}
.nbt-cardActions{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:2px}
.nbt-empty{display:flex;flex-direction:column;align-items:center;gap:10px;padding:56px 20px;text-align:center;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:1.7}
.nbt-emptyIcon{opacity:.55}
/* --dsw-alias-bg-base 在壁纸主题下是半透明的（当前 0.34），单用会让下层正文透上来；先垫一层不透明的 layer-1，再叠主题色。 */
.nbt-overlay{position:absolute;inset:0;z-index:60;display:flex;flex-direction:column;background:linear-gradient(0deg,var(--dsw-alias-bg-base),var(--dsw-alias-bg-base)),var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary)}
.nbt-overlayHead{flex:none;display:flex;align-items:center;gap:10px;padding:14px max(20px,3vw);border-bottom:1px solid var(--dsw-alias-border-l1)}
.nbt-overlayTitle{flex:1;min-width:0;font-size:15px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nbt-editor{flex:1;min-height:0;display:flex;flex-direction:column;width:100%;max-width:1080px;margin:0 auto;padding:18px max(28px,5vw) 32px;box-sizing:border-box}
.nbt-titleInput{flex:none;box-sizing:border-box;width:100%;padding:6px 2px 12px;border:0;border-bottom:1px solid var(--dsw-alias-border-l1);background:transparent;color:inherit;font:inherit;font-size:22px;line-height:1.35;font-weight:600;outline:none}
.nbt-titleInput::placeholder{color:var(--dsw-alias-label-secondary);opacity:.6}
.nbt-textarea{flex:1;min-height:200px;box-sizing:border-box;width:100%;margin:14px 0 0;padding:0 2px;border:0;outline:0;background:transparent;color:inherit;resize:none;caret-color:var(--dsw-alias-brand-primary);font:15px/1.8 -apple-system,BlinkMacSystemFont,"PingFang SC","Segoe UI",sans-serif}
.nbt-textarea::placeholder{color:var(--dsw-alias-label-secondary);opacity:.6}
.nbt-saveState{flex:none;font-size:11.5px;color:var(--dsw-alias-label-secondary);display:inline-flex;align-items:center;gap:6px}
.nbt-dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-success-primary)}
.nbt-dotDirty{background:var(--dsw-alias-state-warn-primary)}
.nbt-mindWrap{flex:1;min-height:0;position:relative;overflow:hidden;cursor:grab}
.nbt-mindWrap[data-dragging="true"]{cursor:grabbing}
.nbt-mindSvg{width:100%;height:100%;display:block;touch-action:none}
.nbt-mindNode{cursor:pointer}
.nbt-mindNode rect{transition:filter .12s}
.nbt-mindNode:hover rect{filter:brightness(1.12)}
.nbt-mindFoot{flex:none;display:flex;align-items:center;gap:10px;padding:10px max(20px,3vw);border-top:1px solid var(--nbt-line);font-size:11.5px;color:var(--nbt-ink-soft)}
.nbt-mask{position:absolute;inset:0;z-index:80;display:grid;place-items:center;padding:24px;background:rgba(8,10,14,.48)}
.nbt-modal{width:min(560px,100%);max-height:min(80vh,720px);display:flex;flex-direction:column;border:1px solid var(--nbt-line);border-radius:16px;background:var(--nbt-card);box-shadow:0 20px 50px rgba(40,50,70,.18);overflow:hidden}
.nbt-modalHead{padding:16px 18px 6px}
.nbt-modalTitle{margin:0;font-size:15px;font-weight:600}
.nbt-modalHint{margin:6px 0 0;font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary)}
.nbt-modalBody{flex:1;min-height:0;overflow:auto;padding:12px 18px}
.nbt-preview{margin:0;padding:12px 14px;border:1px solid var(--nbt-line);border-radius:10px;background:color-mix(in srgb,#5B7FA6 5%,var(--dsw-alias-bg-base));font:12px/1.7 ui-monospace,SFMono-Regular,Menlo,monospace;white-space:pre-wrap;word-break:break-word;color:var(--dsw-alias-label-primary)}
.nbt-modalFoot{flex:none;display:flex;justify-content:flex-end;gap:8px;padding:12px 18px 16px}
.nbt-toast{position:absolute;left:50%;bottom:24px;z-index:90;transform:translateX(-50%);padding:9px 16px;border-radius:999px;background:color-mix(in srgb,#3E4A5C 92%,var(--dsw-alias-bg-base));color:#fff;font-size:12.5px;line-height:1.4;box-shadow:0 10px 26px rgba(40,50,70,.25);max-width:min(560px,86vw);text-align:center}
@media (max-width:1080px){.nbt-rail{width:176px}.nbt-list{width:204px}}
@media (max-width:860px){.nbt-rail{display:none}}
@media (max-width:720px){.nbt-list{width:180px}}
`

    // ---------- 工具 ----------

    function routeUrl(path) {
      const base = typeof document === 'undefined' ? undefined : document.baseURI
      return new URL(path, base ?? 'http://127.0.0.1/').toString()
    }

    async function post(path, payload) {
      const res = await fetch(routeUrl(path), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || data?.ok !== true) {
        throw new Error(data?.error || `请求失败（${res.status}）`)
      }
      return data.result ?? {}
    }

    const api = (action, payload = {}) => post(ROUTE, { action, ...payload })

    function formatTime(ts, t) {
      if (!ts) return ''
      const diff = Date.now() - ts
      if (diff < 60_000) return t('justNow')
      if (diff < 3_600_000) return t('minutesAgo', { count: Math.floor(diff / 60_000) })
      if (diff < 86_400_000) return t('hoursAgo', { count: Math.floor(diff / 3_600_000) })
      return t('daysAgo', { count: Math.floor(diff / 86_400_000) })
    }

    function summarize(content) {
      const text = String(content ?? '').trim()
      if (!text) return ''
      return text.length > 220 ? `${text.slice(0, 220)}…` : text
    }

    /** 记忆里要写入的全文。 */
    function memoryText(note, project) {
      const head = `【${project?.name || '未分组'}】${note.title || '无标题'}`
      const body = String(note.content ?? '').trim()
      return body ? `${head}\n\n${body}` : head
    }

    // ---------- 脑图布局 ----------

    const NODE_GAP_Y = 46
    const NODE_GAP_X = 216

    function buildLayout(tree, collapsed, t) {
      const nodes = []
      const links = []
      let cursor = 0

      const measure = (title) => Math.min(190, Math.max(72, 26 + String(title).length * 13))

      const walk = (node, depth, parent) => {
        const item = {
          key: `${depth}:${nodes.length}:${String(node.title).slice(0, 24)}`,
          title: String(node.title ?? t('noTitle')),
          depth,
          width: measure(node.title),
          children: Array.isArray(node.children) ? node.children : [],
          parent,
          collapsed: collapsed.has(`${depth}:${String(node.title)}`),
          x: depth * NODE_GAP_X,
          y: 0,
        }
        nodes.push(item)
        if (parent) links.push({ from: parent, to: item })

        if (item.collapsed || item.children.length === 0) {
          item.y = cursor * NODE_GAP_Y
          cursor += 1
          return item
        }
        const kids = item.children.map((child) => walk(child, depth + 1, item))
        const first = kids[0]
        const last = kids[kids.length - 1]
        item.y = (first.y + last.y) / 2
        return item
      }

      walk(tree, 0, null)
      return { nodes, links, width: (Math.max(0, ...nodes.map((n) => n.depth)) + 1) * NODE_GAP_X + 220, height: Math.max(cursor, 1) * NODE_GAP_Y + 40 }
    }

    // ---------- 小组件 ----------

    function NoteIcon({ size = 16 }) {
      return h(
        'svg',
        { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' },
        h('path', { d: 'M5 3.5h11.5A2.5 2.5 0 0 1 19 6v14.5H7.5A2.5 2.5 0 0 1 5 18V3.5Z' }),
        h('path', { d: 'M5 18a2.5 2.5 0 0 1 2.5-2.5H19' }),
        h('path', { d: 'M9 7.5h6M9 11h4' }),
      )
    }

    function Chevron({ dir = 'right', size = 12 }) {
      const d = dir === 'down' ? 'M6 9l6 6 6-6' : dir === 'left' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }, h('path', { d }))
    }

    function MindmapView({ note, project, t, onClose }) {
      const map = note?.mindmap
      const [collapsed, setCollapsed] = useState(() => new Set())
      const [view, setView] = useState({ scale: 1, tx: 24, ty: 20 })
      const dragRef = useRef(null)

      const layout = useMemo(() => {
        if (!map?.tree) return null
        return buildLayout(map.tree, collapsed, t)
      }, [map, collapsed, t])

      const toggle = (node) => {
        const key = `${node.depth}:${node.title}`
        setCollapsed((prev) => {
          const next = new Set(prev)
          if (next.has(key)) next.delete(key)
          else next.add(key)
          return next
        })
      }

      const onWheel = (event) => {
        event.preventDefault()
        const factor = event.deltaY > 0 ? 0.9 : 1.1
        setView((prev) => ({ ...prev, scale: Math.min(2.4, Math.max(0.35, prev.scale * factor)) }))
      }

      const onDown = (event) => {
        dragRef.current = { x: event.clientX, y: event.clientY, tx: view.tx, ty: view.ty }
        event.currentTarget.setAttribute('data-dragging', 'true')
      }
      const onMove = (event) => {
        const drag = dragRef.current
        if (!drag) return
        setView((prev) => ({ ...prev, tx: drag.tx + (event.clientX - drag.x), ty: drag.ty + (event.clientY - drag.y) }))
      }
      const onUp = (event) => {
        dragRef.current = null
        event.currentTarget.removeAttribute('data-dragging')
      }

      return h(
        'div',
        { className: 'nbt-overlay' },
        h(
          'div',
          { className: 'nbt-overlayHead' },
          h('button', { className: 'nbt-btn', onClick: onClose }, h(Chevron, { dir: 'left' }), t('back')),
          h('div', { className: 'nbt-overlayTitle' }, `${note?.title || t('noTitle')} · ${t('mindmap')}`),
          h('span', { className: 'nbt-chip' + (map?.source === 'ai' ? ' nbt-chipOn' : ' nbt-chipWarn') }, map?.source === 'ai' ? t('aiBadge') : t('outlineBadge')),
        ),
        layout
          ? h(
              'div',
              { className: 'nbt-mindWrap', onMouseDown: onDown, onMouseMove: onMove, onMouseUp: onUp, onMouseLeave: onUp, onWheel },
              h(
                'svg',
                { className: 'nbt-mindSvg' },
                h(
                  'g',
                  { transform: `translate(${view.tx} ${view.ty}) scale(${view.scale})` },
                  layout.links.map((link, index) =>
                    h('path', {
                      key: `l${index}`,
                      d: `M${link.from.x + link.from.width} ${link.from.y} C${link.from.x + link.from.width + 60} ${link.from.y}, ${link.to.x - 60} ${link.to.y}, ${link.to.x} ${link.to.y}`,
                      fill: 'none',
                      stroke: 'color-mix(in srgb, #5B7FA6 38%, transparent)',
                      strokeWidth: 1.6,
                    }),
                  ),
                  layout.nodes.map((node) => {
                    const isRoot = node.depth === 0
                    const hasKids = node.children.length > 0
                    const fill = isRoot
                      ? 'color-mix(in srgb, #5B7FA6 52%, var(--dsw-alias-bg-base))'
                      : node.depth === 1
                        ? 'color-mix(in srgb, #5B7FA6 15%, var(--dsw-alias-bg-base))'
                        : 'var(--nbt-card)'
                    const stroke = isRoot ? 'transparent' : 'var(--nbt-line)'
                    const textColor = 'var(--dsw-alias-label-primary)'
                    return h(
                      'g',
                      { key: node.key, className: 'nbt-mindNode', transform: `translate(${node.x} ${node.y})`, onClick: hasKids ? () => toggle(node) : undefined },
                      h('rect', { x: 0, y: -16, width: node.width, height: 32, rx: 8, fill, stroke, strokeWidth: 1 }),
                      h(
                        'text',
                        { x: 10, y: 1, dominantBaseline: 'middle', fill: textColor, fontSize: isRoot ? 13.5 : 12.5, fontWeight: isRoot ? 600 : 400 },
                        node.title.length > 16 ? `${node.title.slice(0, 15)}…` : node.title,
                      ),
                      hasKids
                        ? h(
                            'g',
                            { transform: `translate(${node.width - 2} 0)` },
                            h('circle', { cx: 8, cy: 0, r: 7, fill: 'var(--nbt-card)', stroke: 'var(--nbt-line)' }),
                            h(
                              'text',
                              { x: 8, y: 1, textAnchor: 'middle', dominantBaseline: 'middle', fill: 'var(--dsw-alias-label-secondary)', fontSize: 10 },
                              node.collapsed ? '+' : '−',
                            ),
                          )
                        : null,
                    )
                  }),
                ),
              ),
            )
          : h('div', { className: 'nbt-empty' }, h(NoteIcon, { size: 34 }), t('mindmapEmpty')),
        h(
          'div',
          { className: 'nbt-mindFoot' },
          h(
            'span',
            {
              title: map?.error || t('mindmapHint'),
              style: { flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: map?.error ? 'var(--dsw-alias-state-warn-primary)' : undefined },
            },
            map?.error ? `${t('mindmapHint')} · ${map.error}` : t('mindmapHint'),
          ),
          h('span', { style: { flex: 'none' } }, `${Math.round(view.scale * 100)}%`),
        ),
      )
    }

    function EditorPane({ note, t, onSave, onMindmap, onSync, onDelete, busy }) {
      const [title, setTitle] = useState(note.title || '')
      const [content, setContent] = useState(note.content || '')
      const [status, setStatus] = useState('saved')
      const timerRef = useRef(null)
      const latestRef = useRef({ title, content })
      latestRef.current = { title, content }

      const flush = useCallback(async () => {
        const { title: nextTitle, content: nextContent } = latestRef.current
        if (nextTitle === (note.title || '') && nextContent === (note.content || '')) {
          setStatus('saved')
          return
        }
        setStatus('saving')
        try {
          await onSave(note.id, nextTitle, nextContent)
          setStatus('saved')
        } catch {
          setStatus('dirty')
        }
      }, [note.id, note.title, note.content, onSave])

      const flushRef = useRef(flush)
      flushRef.current = flush

      useEffect(() => {
        return () => {
          if (timerRef.current) clearTimeout(timerRef.current)
          flushRef.current()
        }
      }, [])

      const schedule = () => {
        setStatus('dirty')
        if (timerRef.current) clearTimeout(timerRef.current)
        timerRef.current = setTimeout(() => flushRef.current(), 700)
      }

      return h(
        'div',
        { className: 'nbt-editorPane' },
        h(
          'div',
          { className: 'nbt-editorHead' },
          h('div', { className: 'nbt-editorActions' },
            h('button', { className: 'nbt-btn nbt-btnMap', onClick: () => onMindmap(note.id), disabled: busy }, t('mindmap')),
            h('button', { className: 'nbt-btn' + (note.syncedAt ? ' nbt-btnSynced' : ' nbt-btnSync'), onClick: () => onSync(note.id), disabled: busy }, note.syncedAt ? t('synced') : note.memoryId ? t('syncUpdate') : t('sync')),
            h('button', { className: 'nbt-btn nbt-btnDanger', onClick: () => onDelete(note) }, t('delete')),
          ),
        ),
        h(
          'div',
          { className: 'nbt-editorBody' },
          h('input', {
            className: 'nbt-titleInput',
            value: title,
            placeholder: t('titlePlaceholder'),
            onChange: (event) => {
              setTitle(event.target.value)
              schedule()
            },
          }),
          h('textarea', {
            className: 'nbt-textarea',
            value: content,
            placeholder: t('contentPlaceholder'),
            onChange: (event) => {
              setContent(event.target.value)
              schedule()
            },
            onBlur: () => flushRef.current(),
          }),
        ),
        h(
          'div',
          { className: 'nbt-editorFoot' },
          h('span', { className: 'nbt-dot' + (status === 'dirty' ? ' nbt-dotDirty' : '') }),
          h('span', null, status === 'saving' ? t('saving') : status === 'dirty' ? t('unsaved') : t('saved')),
          h('span', { style: { flex: 1 } }),
          h('span', null, t('savedAt', { time: formatTime(note.updatedAt, t) })),
        ),
      )
    }

    // ---------- 主面板 ----------

    function NotebookPanel({ t }) {
      const [data, setData] = useState({ projects: [], notes: [], loading: true })
      const [error, setError] = useState('')
      const [activeId, setActiveId] = useState('')
      const [editingId, setEditingId] = useState('')
      const [mindmapId, setMindmapId] = useState('')
      const [busy, setBusy] = useState('')
      const [toast, setToast] = useState('')
      const [draftName, setDraftName] = useState('')
      const [ask, setAsk] = useState(null)
      const [confirmSync, setConfirmSync] = useState(null)
      const toastTimer = useRef(null)

      const flash = useCallback((message) => {
        setToast(message)
        if (toastTimer.current) clearTimeout(toastTimer.current)
        toastTimer.current = setTimeout(() => setToast(''), 2600)
      }, [])

      const reload = useCallback(async () => {
        try {
          const state = await api('state')
          setData({ projects: state.projects ?? [], notes: state.notes ?? [], loading: false })
          setError('')
          if (state.recovered) flash(t('recovered'))
          return state
        } catch (cause) {
          setData((prev) => ({ ...prev, loading: false }))
          setError(String(cause?.message ?? cause))
          return null
        }
      }, [flash, t])

      useEffect(() => {
        let alive = true
        ;(async () => {
          const state = await reload()
          if (!alive || !state) return
          setActiveId((prev) => prev || state.projects?.[0]?.id || '')
        })()
        return () => {
          alive = false
        }
      }, [reload])

      const projects = data.projects
      const notes = data.notes
      const activeProject = projects.find((item) => item.id === activeId) || projects[0] || null
      const activeNotes = useMemo(
        () => (activeProject ? notes.filter((note) => note.projectId === activeProject.id).sort((a, b) => (a.order - b.order) || (a.createdAt - b.createdAt)) : []),
        [notes, activeProject],
      )
      const editingNote = notes.find((note) => note.id === editingId && note.projectId === activeProject?.id) || null
      const mindmapNote = notes.find((note) => note.id === mindmapId) || null

      const patchNote = useCallback((next) => {
        setData((prev) => ({ ...prev, notes: prev.notes.map((note) => (note.id === next.id ? next : note)) }))
      }, [])

      const createProject = async () => {
        const name = draftName.trim()
        if (!name) return
        try {
          const result = await api('project.create', { name })
          setDraftName('')
          await reload()
          setActiveId(result.project.id)
        } catch (cause) {
          flash(String(cause?.message ?? cause))
        }
      }

      const removeProject = (project) => {
        const count = notes.filter((note) => note.projectId === project.id).length
        setAsk({
          message: t('confirmDeleteProject', { name: project.name, count }),
          onYes: async () => {
            try {
              await api('project.delete', { id: project.id })
              setActiveId('')
              await reload()
            } catch (cause) {
              flash(String(cause?.message ?? cause))
            }
          },
        })
      }

      const renameProject = (project) => {
        const next = window.prompt(t('rename'), project.name)
        if (!next || !next.trim()) return
        api('project.rename', { id: project.id, name: next.trim() })
          .then(reload)
          .catch((cause) => flash(String(cause?.message ?? cause)))
      }

      const createNote = async () => {
        if (!activeProject) return
        try {
          const result = await api('note.create', { projectId: activeProject.id })
          await reload()
          setEditingId(result.note.id)
        } catch (cause) {
          flash(String(cause?.message ?? cause))
        }
      }

      const saveNote = useCallback(
        async (id, title, content) => {
          const result = await api('note.save', { id, title, content })
          patchNote(result.note)
          return result.note
        },
        [patchNote],
      )

      const deleteNote = (note) => {
        setAsk({
          message: t('confirmDeleteNote'),
          onYes: async () => {
            try {
              await api('note.delete', { id: note.id })
              if (editingId === note.id) setEditingId('')
              if (mindmapId === note.id) setMindmapId('')
              await reload()
            } catch (cause) {
              flash(String(cause?.message ?? cause))
            }
          },
        })
      }

      const openMindmap = async (id) => {
        const note = notes.find((item) => item.id === id)
        if (!note) return
        const fresh = !note.mindmap || note.mindmap.stale
        if (!fresh) {
          setMindmapId(id)
          return
        }
        if (!String(note.content ?? '').trim()) {
          flash(t('mindmapEmpty'))
          return
        }
        setBusy(id)
        try {
          const result = await api('mindmap.generate', { id })
          patchNote(result.note)
          setMindmapId(id)
          if (result.mindmap?.error) flash(t('outlineBadge') + ' · ' + result.mindmap.error)
        } catch (cause) {
          flash(String(cause?.message ?? cause))
        } finally {
          setBusy('')
        }
      }

      const startSync = (id) => {
        const note = notes.find((item) => item.id === id)
        if (!note) return
        setConfirmSync({ note, text: memoryText(note, activeProject) })
      }

      const doSync = async () => {
        const pending = confirmSync
        if (!pending) return
        setBusy(pending.note.id)
        try {
          const body = pending.note.memoryId
            ? { action: 'memory.update', id: pending.note.memoryId, content: pending.text }
            : { action: 'memory.add', content: pending.text }
          const result = await post(MEMORY_ROUTE, body)
          const memoryId = pending.note.memoryId || result?.id || ''
          const saved = await api('note.synced', { id: pending.note.id, memoryId })
          patchNote(saved.note)
          setConfirmSync(null)
          flash(t('syncDone'))
        } catch (cause) {
          flash(t('syncFailed', { message: String(cause?.message ?? cause) }))
        } finally {
          setBusy('')
        }
      }

      const regenerate = async () => {
        if (!mindmapNote) return
        setBusy(mindmapNote.id)
        try {
          const result = await api('mindmap.generate', { id: mindmapNote.id })
          patchNote(result.note)
        } catch (cause) {
          flash(String(cause?.message ?? cause))
        } finally {
          setBusy('')
        }
      }

      if (data.loading) {
        return h('div', { className: 'nbt-root' }, h('div', { className: 'nbt-empty' }, t('loading')))
      }

      return h(
        'div',
        { className: 'nbt-root' },
        h(
          'div',
          { className: 'nbt-head' },
          h('div', { className: 'nbt-mark' }, h(NoteIcon, { size: 19 })),
          h(
            'div',
            { className: 'nbt-headText' },
            h('h1', { className: 'nbt-title' }, t('title')),
            h('p', { className: 'nbt-subtitle' }, t('subtitle')),
          ),
        ),
        h(
          'div',
          { className: 'nbt-body' },
          h(
            'aside',
            { className: 'nbt-rail' },
            h('div', { className: 'nbt-railHead' }, h('span', null, t('projects'))),
            h(
              'div',
              { className: 'nbt-railList' },
              projects.length === 0
                ? h('div', { style: { padding: '8px 6px', fontSize: 12, color: 'var(--nbt-ink-soft)', lineHeight: 1.6 } }, t('emptyProjects'))
                : projects.map((project) =>
                    h(
                      'button',
                      {
                        key: project.id,
                        className: 'nbt-project',
                        'data-active': project.id === activeProject?.id ? 'true' : 'false',
                        onClick: () => {
                          setActiveId(project.id)
                          setEditingId('')
                        },
                        onDoubleClick: () => renameProject(project),
                        title: project.name,
                      },
                      h(NoteIcon, { size: 14 }),
                      h('span', { className: 'nbt-projectName' }, project.name),
                      h('span', { className: 'nbt-projectCount' }, notes.filter((note) => note.projectId === project.id).length),
                    ),
                  ),
            ),
            h(
              'div',
              { className: 'nbt-railFoot' },
              h('input', {
                className: 'nbt-input',
                value: draftName,
                placeholder: t('projectName'),
                onChange: (event) => setDraftName(event.target.value),
                onKeyDown: (event) => {
                  if (event.key === 'Enter') createProject()
                },
              }),
              h('button', { className: 'nbt-btn', onClick: createProject, disabled: !draftName.trim() }, t('addProject')),
            ),
          ),
          h(
            'section',
            { className: 'nbt-list' },
            h(
              'div',
              { className: 'nbt-listHead' },
              h('span', { className: 'nbt-listTitle' }, activeProject ? activeProject.name : t('projects')),
              activeProject
                ? h('button', { className: 'nbt-btn nbt-btnGhost', style: { height: 24, padding: '0 8px', fontSize: 11 }, onClick: () => renameProject(activeProject) }, t('rename'))
                : null,
              activeProject
                ? h('button', { className: 'nbt-btn nbt-btnGhost nbt-btnDanger', style: { height: 24, padding: '0 8px', fontSize: 11 }, onClick: () => removeProject(activeProject) }, t('removeProject'))
                : null,
            ),
            h(
              'div',
              { className: 'nbt-listBody' },
              error
                ? h('div', { style: { padding: '10px 8px', fontSize: 12, color: 'var(--nbt-danger-ink)', lineHeight: 1.7 } }, t('loadFailed', { message: error }))
                : !activeProject
                  ? h('div', { style: { padding: '10px 8px', fontSize: 12, color: 'var(--nbt-ink-soft)', lineHeight: 1.7 } }, t('emptyProjects'))
                  : activeNotes.length === 0
                    ? h('div', { style: { padding: '10px 8px', fontSize: 12, color: 'var(--nbt-ink-soft)', lineHeight: 1.7 } }, t('emptyProject'))
                    : activeNotes.map((note) =>
                        h(
                          'button',
                          {
                            key: note.id,
                            className: 'nbt-noteItem',
                            'data-active': note.id === editingId ? 'true' : 'false',
                            onClick: () => setEditingId(note.id),
                            title: note.title || t('noTitle'),
                          },
                          h('span', { className: 'nbt-noteTitle' }, note.title || t('noTitle')),
                          h('span', { className: 'nbt-noteMeta' }, note.syncedAt ? `${t('synced')} · ` : '', formatTime(note.updatedAt, t)),
                        ),
                      ),
            ),
            h(
              'div',
              { className: 'nbt-listFoot' },
              h('button', { className: 'nbt-btn nbt-btnPrimary', style: { width: '100%' }, onClick: createNote, disabled: !activeProject }, '+ ', t('insertPanel')),
            ),
          ),
          h(
            'main',
            { className: 'nbt-editorPane' },
            editingNote
              ? h(EditorPane, {
                  key: editingNote.id,
                  note: editingNote,
                  t,
                  busy: busy === editingNote.id,
                  onSave: saveNote,
                  onMindmap: openMindmap,
                  onSync: startSync,
                  onDelete: deleteNote,
                })
              : h('div', { className: 'nbt-empty' }, h(NoteIcon, { size: 36 }), activeProject ? t('pickNote') : t('emptyProjects')),
          ),
        ),
        mindmapNote
          ? h(MindmapView, { note: mindmapNote, project: activeProject, t, onClose: () => setMindmapId('') })
          : null,
        ask
          ? h(
              'div',
              { className: 'nbt-mask', onClick: () => setAsk(null) },
              h(
                'div',
                { className: 'nbt-modal', onClick: (event) => event.stopPropagation() },
                h('div', { className: 'nbt-modalHead' }, h('h3', { className: 'nbt-modalTitle' }, ask.message)),
                h(
                  'div',
                  { className: 'nbt-modalFoot' },
                  h('button', { className: 'nbt-btn', onClick: () => setAsk(null) }, t('cancel')),
                  h(
                    'button',
                    {
                      className: 'nbt-btn nbt-btnDanger',
                      onClick: async () => {
                        const run = ask.onYes
                        setAsk(null)
                        await run()
                      },
                    },
                    t('confirmYes'),
                  ),
                ),
              ),
            )
          : null,
        confirmSync
          ? h(
              'div',
              { className: 'nbt-mask', onClick: () => setConfirmSync(null) },
              h(
                'div',
                { className: 'nbt-modal', onClick: (event) => event.stopPropagation() },
                h(
                  'div',
                  { className: 'nbt-modalHead' },
                  h('h3', { className: 'nbt-modalTitle' }, t('confirmSyncTitle')),
                  h('p', { className: 'nbt-modalHint' }, t('confirmSyncHint')),
                ),
                h('div', { className: 'nbt-modalBody' }, h('pre', { className: 'nbt-preview' }, confirmSync.text)),
                h(
                  'div',
                  { className: 'nbt-modalFoot' },
                  h('button', { className: 'nbt-btn', onClick: () => setConfirmSync(null) }, t('cancel')),
                  h('button', { className: 'nbt-btn nbt-btnPrimary', onClick: doSync, disabled: busy === confirmSync.note.id }, busy === confirmSync.note.id ? t('syncing') : t('confirm')),
                ),
              ),
            )
          : null,
        toast ? h('div', { className: 'nbt-toast' }, toast) : null,
      )
    }

    // ---------- 注册 ----------

    const inject = ['slots', 'locale']

    function apply(ctx) {
      const slots = ctx.slots
      const locale = ctx.locale

      ctx.effect(() => {
        const ids = new Set(['zh', 'en'])
        try {
          const snapshot = locale.getLocale()
          if (snapshot && snapshot.active) ids.add(snapshot.active)
          if (snapshot && snapshot.locales) {
            for (const entry of snapshot.locales) {
              if (entry && entry.id) ids.add(entry.id)
            }
          }
        } catch {}
        const disposers = []
        for (const id of ids) {
          const dict = /^zh/i.test(id) ? zh : en
          try {
            disposers.push(locale.register(NS, id, dict))
          } catch {}
        }
        return () => {
          for (const dispose of disposers) {
            try {
              dispose()
            } catch {}
          }
        }
      }, 'dsh-notebook: dictionaries')

      ctx.effect(() => {
        const tag = document.createElement('style')
        tag.setAttribute('data-dsh-notebook', '')
        tag.textContent = CSS
        document.head.appendChild(tag)
        return () => {
          try {
            tag.remove()
          } catch {}
        }
      }, 'dsh-notebook: styles')

      const t = locale.bind(NS)

      ctx.effect(() => {
        const handoffs = []

        const whenSlot = (name, register) => {
          if (typeof slots.inject !== 'function') {
            handoffs.push(register())
            return undefined
          }
          return slots.inject(name, () => {
            const off = register()
            handoffs.push(off)
            return off
          })
        }

        const onMain = whenSlot('main', () =>
          slots.register(
            {
              name: 'main',
              key: PANEL_ID,
              locale: NS,
              inject: () => ({ t }),
            },
            () => h(NotebookPanel, { t }),
          ),
        )

        const onRow = whenSlot('sidebar.panellist', () =>
          slots.register(
            {
              name: 'sidebar.panellist',
              id: PANEL_ID,
              order: 5,
              label: () => t('nav'),
              locale: NS,
            },
            (owner = {}) => h(NoteIcon, { size: owner.size || 16 }),
          ),
        )

        return () => {
          try {
            const layout = ctx.get('layout')
            if (layout && layout.panelInfo.getSnapshot().activePanelId === PANEL_ID) {
              layout.selectPanel(null)
            }
          } catch {}
          for (const off of handoffs.splice(0)) {
            try {
              if (typeof off === 'function') off()
            } catch {}
          }
          for (const off of [onRow, onMain]) {
            try {
              if (typeof off === 'function') off()
            } catch {}
          }
        }
      }, 'dsh-notebook: slots')
    }

    const activate = (ctx) => {
      try {
        return apply(ctx)
      } catch (error) {
        console.error(`[${NS}] 客户端插件激活失败：`, error)
        throw error
      }
    }

    return { name: NS, inject, apply: activate }
  },
})
