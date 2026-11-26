/**
 * 脑图：优先让当前模型把整篇笔记提炼成树；失败就回退成本地大纲树。
 *
 * 模型调用沿用 dsh-memory 的做法：取 agent 当前选定的 provider/model，
 * 用 prepareCall + stream 收一次非流式回答，不额外配凭证。
 */

const MAX_DEPTH = 4
const MAX_NODES = 40
const MAX_TITLE = 60

const SYSTEM = [
  '你是笔记结构化助手。把用户给的笔记提炼成一张思维导图。',
  '只输出 JSON，不要解释、不要 Markdown 代码块。',
  '格式：{"title":"根主题","children":[{"title":"分支","children":[{"title":"要点","children":[]}]}]}',
  '规则：根节点是笔记主题；children 3-6 个主要分支；每个分支最多 4 个要点；总节点不超过 30；节点标题是简短名词短语，不超过 20 字。',
].join('\n')

function backgroundSession(ctx) {
  try {
    const id = ctx?.get('agents')?.currentInitiator?.()?.session?.id
    if (id) return String(id)
  } catch {}
  return 'dsh-notebook-background'
}

function readFailure(error) {
  const message = error instanceof Error ? error.message : String(error ?? '')
  try {
    const parsed = JSON.parse(message)
    const inner = parsed?.error ?? parsed
    if (typeof inner?.message === 'string' && inner.message.trim()) return inner.message
  } catch {}
  return message || '模型调用失败'
}

async function callModel(ctx, promptText) {
  const llm = ctx.get('llm')
  if (!llm || typeof llm.prepareCall !== 'function') throw new Error('没有可用的模型服务')
  const route = ctx.get('agentDefaultModel')?.currentSelection?.()
  if (!route?.provider || !route?.model) throw new Error('还没有选定默认模型')

  const controls = {
    provider: route.provider,
    model: route.model,
    maxTokens: 2000,
    temperature: 0.2,
    sessionId: backgroundSession(ctx),
  }
  const timeout = AbortSignal.timeout(120_000)
  let prepared
  try {
    prepared = await llm.prepareCall(controls, timeout)
  } catch (error) {
    throw new Error(readFailure(error))
  }
  const config = prepared?.config ?? controls
  let answer = ''
  for await (const chunk of prepared.stream({
    ...config,
    messages: [{ role: 'user', content: [{ type: 'text', text: promptText }] }],
    system: SYSTEM,
    signal: timeout,
  })) {
    if (chunk?.type === 'text-delta' && typeof chunk.text === 'string') answer += chunk.text
    if (chunk?.type === 'finish') {
      if (chunk.reason?.kind === 'error') throw new Error(chunk.reason.failure?.message ?? '模型调用失败')
      if (chunk.reason?.kind === 'max-tokens') throw new Error('模型回答被 token 上限截断')
    }
  }
  if (!answer.trim()) throw new Error('模型没有返回内容')
  return answer.trim()
}

function clipTitle(value) {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim()
  if (!text) return '未命名'
  return text.length > MAX_TITLE ? `${text.slice(0, MAX_TITLE - 1)}…` : text
}

/** 把模型返回的 JSON 裁成合法树；结构不对返回 null。 */
function sanitizeTree(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  if (typeof raw.title !== 'string' || !raw.title.trim()) return null
  let count = 0

  const walk = (node, depth) => {
    if (count >= MAX_NODES) return null
    count += 1
    const out = { title: clipTitle(node.title), children: [] }
    if (depth >= MAX_DEPTH) return out
    const children = Array.isArray(node.children) ? node.children : []
    for (const child of children) {
      if (count >= MAX_NODES) break
      if (!child || typeof child !== 'object') continue
      if (typeof child.title !== 'string' || !child.title.trim()) continue
      const made = walk(child, depth + 1)
      if (made) out.children.push(made)
    }
    return out
  }

  return walk(raw, 1)
}

function parseModelTree(text) {
  let body = text.trim()
  const fence = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(body)
  if (fence) body = fence[1].trim()
  // 容忍前后有解释文字：截取第一个 { 到最后一个 }。
  const start = body.indexOf('{')
  const end = body.lastIndexOf('}')
  if (start >= 0 && end > start) body = body.slice(start, end + 1)
  let parsed
  try {
    parsed = JSON.parse(body)
  } catch {
    return null
  }
  return sanitizeTree(parsed)
}

/** 本地大纲：Markdown 标题 / 列表优先，没有结构就按段落。 */
export function outlineTree(note) {
  const root = { title: clipTitle(note.title || '笔记'), children: [] }
  const lines = String(note.content ?? '').split(/\r?\n/)
  const stack = [{ node: root, depth: 0 }]

  for (const rawLine of lines) {
    const line = rawLine.trimEnd()
    const heading = /^(#{1,6})\s+(.+?)\s*$/.exec(line.trim())
    if (heading) {
      const depth = heading[1].length
      while (stack.length > 1 && stack[stack.length - 1].depth >= depth) stack.pop()
      const node = { title: clipTitle(heading[2]), children: [] }
      stack[stack.length - 1].node.children.push(node)
      stack.push({ node, depth })
      continue
    }
    const bullet = /^\s*[-*+]\s+(.+)$/.exec(line)
    if (bullet) {
      stack[stack.length - 1].node.children.push({ title: clipTitle(bullet[1]), children: [] })
    }
  }

  if (root.children.length === 0) {
    const paragraphs = String(note.content ?? '')
      .split(/\n\s*\n/)
      .map((part) => part.trim())
      .filter(Boolean)
      .slice(0, 12)
    for (const paragraph of paragraphs) {
      const firstLine = paragraph.split(/\r?\n/)[0].replace(/^#+\s*/, '').replace(/^[-*+]\s+/, '')
      root.children.push({ title: clipTitle(firstLine), children: [] })
    }
  }

  // 裁剪到节点上限。
  let count = 0
  const trim = (node) => {
    count += 1
    if (count >= MAX_NODES) {
      node.children = []
      return
    }
    node.children = node.children.slice(0, 12).map((child) => {
      trim(child)
      return child
    })
  }
  trim(root)
  return root
}

/**
 * 生成脑图。
 * @returns {Promise<{tree: object, source: 'ai'|'outline', at: number, error?: string}>}
 */
export async function generateMindmap(ctx, note, projectName) {
  const outline = outlineTree(note)
  const content = String(note.content ?? '').trim()
  if (!content) {
    return { tree: outline, source: 'outline', at: Date.now(), error: '笔记还是空的' }
  }
  try {
    const promptText = [
      `项目：${projectName || '未分组'}`,
      `标题：${note.title || '未命名'}`,
      '',
      '正文：',
      content.slice(0, 6000),
    ].join('\n')
    const answer = await callModel(ctx, promptText)
    const tree = parseModelTree(answer)
    if (!tree) throw new Error('模型返回的结构无法解析')
    return { tree, source: 'ai', at: Date.now() }
  } catch (error) {
    return {
      tree: outline,
      source: 'outline',
      at: Date.now(),
      error: readFailure(error),
    }
  }
}
