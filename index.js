/**
 * dsh-notebook —— 笔记记忆台（Host 半区）。
 *
 * 职责：把笔记落盘，并把「读 / 建 / 改 / 删 / 生成脑图」暴露成一条
 * exact HTTP 路由给浏览器半区。浏览器半区拿不到文件系统和模型，
 * 所以这些事都必须在 Host 做。
 */

import { NotebookStore, resolveDataDir } from './host/store.js'
import { createNotebookApi } from './host/routes.js'

export const name = 'dsh-notebook'

/** 这条路由要自己鉴权，所以 connection 是硬依赖。 */
export const inject = ['webServer', 'profileContext', 'connection']

export function apply(ctx) {
  try {
    const store = new NotebookStore(resolveDataDir(ctx))
    ctx.effect(
      () =>
        ctx.webServer.register({
          kind: 'exact',
          path: '/dsh-notebook',
          handler: createNotebookApi(ctx, store),
        }),
      'dsh-notebook: route',
    )
  } catch (error) {
    // Host 侧加载失败不能静默：面板打不开时，这条日志是唯一线索。
    console.error('[dsh-notebook] Host 半区加载失败：', error)
    throw error
  }
}
