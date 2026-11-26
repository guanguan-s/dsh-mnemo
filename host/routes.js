/**
 * Host 路由：POST /dsh-notebook
 *
 * 浏览器半区唯一的数据通道。响应形状与 dsh-memory 对齐：
 * 成功 { ok: true, result }，业务失败 { ok: false, error }。
 * 鉴权自己来：webServer 不会替这条路由加 401。
 */

import { newId } from './store.js'
import { generateMindmap } from './mindmap.js'

const MAX_BODY = 4_000_000

function json(res, status, payload) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(body),
    'cache-control': 'no-store',
  })
  res.end(body)
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let text = ''
    req.setEncoding?.('utf8')
    req.on('data', (chunk) => {
      text += chunk
      if (text.length > MAX_BODY) {
        reject(new Error('请求体过大'))
        req.destroy()
      }
    })
    req.on('end', () => resolve(text))
    req.on('error', reject)
  })
}

function text(value, field) {
  const out = String(value ?? '').trim()
  if (!out) throw new Error(`${field}不能为空`)
  return out
}

function findProject(data, id) {
  const project = data.projects.find((item) => item.id === id)
  if (!project) throw new Error('项目不存在')
  return project
}

function findNote(data, id) {
  const note = data.notes.find((item) => item.id === id)
  if (!note) throw new Error('笔记不存在')
  return note
}

function nextOrder(items, projectId) {
  const scoped = projectId ? items.filter((item) => item.projectId === projectId) : items
  return scoped.reduce((max, item) => Math.max(max, Number(item.order) || 0), -1) + 1
}

function sortProjects(data) {
  data.projects.sort((a, b) => (a.order - b.order) || (a.createdAt - b.createdAt))
}

function sortNotes(data, projectId) {
  const scoped = data.notes.filter((note) => note.projectId === projectId)
  scoped.sort((a, b) => (a.order - b.order) || (a.createdAt - b.createdAt))
  return scoped
}

async function dispatch(action, body, store, ctx) {
  switch (action) {
    case 'state': {
      const data = await store.read()
      return { projects: data.projects, notes: data.notes, recovered: store.recovered }
    }

    case 'project.create':
      return store.write((data) => {
        const name = text(body?.name, '项目名')
        const project = {
          id: newId('p'),
          name,
          createdAt: Date.now(),
          order: nextOrder(data.projects),
        }
        data.projects.push(project)
        sortProjects(data)
        return { project }
      })

    case 'project.rename':
      return store.write((data) => {
        const project = findProject(data, String(body?.id ?? ''))
        project.name = text(body?.name, '项目名')
        return { project }
      })

    case 'project.delete':
      return store.write((data) => {
        const id = String(body?.id ?? '')
        findProject(data, id)
        const removed = data.notes.filter((note) => note.projectId === id).length
        data.projects = data.projects.filter((item) => item.id !== id)
        data.notes = data.notes.filter((note) => note.projectId !== id)
        return { deleted: id, notes: removed }
      })

    case 'project.reorder':
      return store.write((data) => {
        const ids = Array.isArray(body?.ids) ? body.ids.map(String) : []
        const position = new Map(ids.map((id, index) => [id, index]))
        for (const project of data.projects) {
          if (position.has(project.id)) project.order = position.get(project.id)
        }
        sortProjects(data)
        return { projects: data.projects }
      })

    case 'note.create':
      return store.write((data) => {
        const projectId = String(body?.projectId ?? '')
        findProject(data, projectId)
        const note = {
          id: newId('n'),
          projectId,
          title: String(body?.title ?? '').trim() || '新笔记',
          content: typeof body?.content === 'string' ? body.content : '',
          createdAt: Date.now(),
          updatedAt: Date.now(),
          order: nextOrder(data.notes, projectId),
          syncedAt: 0,
          memoryId: '',
          mindmap: null,
        }
        data.notes.push(note)
        return { note }
      })

    case 'note.save':
      return store.write((data) => {
        const note = findNote(data, String(body?.id ?? ''))
        const nextContent = typeof body?.content === 'string' ? body.content : note.content
        const changed = nextContent !== note.content
        if (typeof body?.title === 'string') note.title = body.title.trim() || '新笔记'
        note.content = nextContent
        note.updatedAt = Date.now()
        if (changed) {
          // 正文变了，旧脑图就过期了；保留但标记，用户点「重新生成」才重算。
          if (note.mindmap) note.mindmap.stale = true
          note.syncedAt = 0
        }
        return { note }
      })

    case 'note.delete':
      return store.write((data) => {
        const id = String(body?.id ?? '')
        findNote(data, id)
        data.notes = data.notes.filter((note) => note.id !== id)
        return { deleted: id }
      })

    case 'note.reorder':
      return store.write((data) => {
        const projectId = String(body?.projectId ?? '')
        const ids = Array.isArray(body?.ids) ? body.ids.map(String) : []
        const position = new Map(ids.map((id, index) => [id, index]))
        for (const note of data.notes) {
          if (note.projectId === projectId && position.has(note.id)) note.order = position.get(note.id)
        }
        return { notes: sortNotes(data, projectId) }
      })

    case 'note.synced':
      return store.write((data) => {
        const note = findNote(data, String(body?.id ?? ''))
        note.memoryId = String(body?.memoryId ?? '')
        note.syncedAt = Date.now()
        return { note }
      })

    case 'mindmap.generate': {
      const data = await store.read()
      const note = findNote(data, String(body?.id ?? ''))
      const project = data.projects.find((item) => item.id === note.projectId)
      const mindmap = await generateMindmap(ctx, note, project?.name ?? '')
      return store.write((current) => {
        const target = findNote(current, note.id)
        target.mindmap = mindmap
        return { note: target, mindmap }
      })
    }

    default:
      throw new Error(`未知操作：${action || '（空）'}`)
  }
}

export function createNotebookApi(ctx, store) {
  return async function handler(req, res) {
    // 这条路由携带用户笔记，只答浏览器 Connection 已经放行的请求。
    if (!ctx.connection?.authorizeIndex?.(req, res)) return
    if (req.method !== 'POST') return json(res, 405, { ok: false, error: '只接受 POST' })

    let body
    try {
      body = JSON.parse(await readBody(req))
    } catch (error) {
      return json(res, 400, { ok: false, error: `请求不是合法 JSON：${error?.message ?? error}` })
    }

    try {
      const result = await dispatch(String(body?.action ?? ''), body, store, ctx)
      json(res, 200, { ok: true, result })
    } catch (error) {
      json(res, 200, { ok: false, error: error?.message ?? String(error) })
    }
  }
}
