/**
 * 笔记数据层：一个 JSON 文件，读进内存，写盘原子化。
 *
 * 写盘走「临时文件 + rename」；覆盖前把旧文件复制成 .bak。
 * 文件坏了就改名留档（.corrupt-<时间戳>），以空结构继续，不阻塞使用。
 */

import { copyFile, mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'

export const FILE_VERSION = 1

/** 数据目录：优先 profile 目录，退回 ~/.dsh/notebook。 */
export function resolveDataDir(ctx) {
  const profileDir = ctx?.profileContext?.dir
  return profileDir ? join(profileDir, 'notebook') : join(homedir(), '.dsh', 'notebook')
}

export function newId(prefix) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
}

function emptyData() {
  return { version: FILE_VERSION, projects: [], notes: [] }
}

function normalize(raw) {
  const data = emptyData()
  if (!raw || typeof raw !== 'object') return data
  if (Array.isArray(raw.projects)) {
    for (const item of raw.projects) {
      if (!item || typeof item !== 'object') continue
      const id = String(item.id ?? '').trim()
      const name = String(item.name ?? '').trim()
      if (!id || !name) continue
      data.projects.push({
        id,
        name,
        createdAt: Number(item.createdAt) || Date.now(),
        order: Number(item.order) || 0,
      })
    }
  }
  if (Array.isArray(raw.notes)) {
    for (const item of raw.notes) {
      if (!item || typeof item !== 'object') continue
      const id = String(item.id ?? '').trim()
      const projectId = String(item.projectId ?? '').trim()
      if (!id || !projectId) continue
      data.notes.push({
        id,
        projectId,
        title: String(item.title ?? '').trim(),
        content: typeof item.content === 'string' ? item.content : '',
        createdAt: Number(item.createdAt) || Date.now(),
        updatedAt: Number(item.updatedAt) || Number(item.createdAt) || Date.now(),
        order: Number(item.order) || 0,
        syncedAt: Number(item.syncedAt) || 0,
        memoryId: String(item.memoryId ?? ''),
        mindmap: normalizeMindmap(item.mindmap),
      })
    }
  }
  data.projects.sort((a, b) => a.order - b.order)
  return data
}

function normalizeMindmap(value) {
  if (!value || typeof value !== 'object') return null
  if (!value.tree || typeof value.tree !== 'object') return null
  return {
    tree: value.tree,
    source: value.source === 'ai' ? 'ai' : 'outline',
    at: Number(value.at) || 0,
    stale: Boolean(value.stale),
    error: typeof value.error === 'string' ? value.error : '',
  }
}

export class NotebookStore {
  constructor(dir) {
    this.dir = dir
    this.file = join(dir, 'notebook.json')
    this.data = null
    this.recovered = false
    this.queue = Promise.resolve()
  }

  async ensure() {
    if (this.data) return this.data
    await mkdir(this.dir, { recursive: true })
    try {
      const raw = await readFile(this.file, 'utf8')
      this.data = normalize(JSON.parse(raw))
    } catch (error) {
      if (error?.code === 'ENOENT') {
        this.data = emptyData()
      } else {
        // 坏文件留档，然后从空结构开始。
        try {
          await rename(this.file, `${this.file}.corrupt-${Date.now()}`)
        } catch {}
        this.data = emptyData()
        this.recovered = true
      }
    }
    return this.data
  }

  /** 读内存快照；不写盘。 */
  async read() {
    return this.ensure()
  }

  /**
   * 串行地改数据并写盘。
   * @param {(data: object) => any} mutate 修改函数，返回值作为结果。
   */
  async write(mutate) {
    const run = this.queue.then(async () => {
      const data = await this.ensure()
      const result = mutate(data)
      const tmp = `${this.file}.tmp`
      const text = JSON.stringify(data, null, 2)
      await writeFile(tmp, text, 'utf8')
      try {
        await copyFile(this.file, `${this.file}.bak`)
      } catch {
        // 第一次写没有旧文件，正常。
      }
      await rename(tmp, this.file)
      return result
    })
    // 失败后队列不能卡死。
    this.queue = run.catch(() => {})
    return run
  }
}
