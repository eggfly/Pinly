import type { Plugin } from 'vite'
import { writeFile, appendFile, mkdir, stat } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

/**
 * Vite 插件：将前端 console.log 输出到终端和文件
 * 在开发模式下，通过 HTTP 请求将日志发送到服务端，并保存到文件供 Cursor agent 读取
 */
export function terminalLogger(): Plugin {
  const logDir = join(process.cwd(), '.vite-logs')
  const logFile = join(logDir, 'browser-console.log')
  let logBuffer: string[] = []
  let flushTimer: NodeJS.Timeout | null = null

  // 确保日志目录存在
  const ensureLogDir = async () => {
    if (!existsSync(logDir)) {
      await mkdir(logDir, { recursive: true })
    }
  }

  // 刷新日志到文件
  const flushLogs = async () => {
    if (logBuffer.length === 0) return
    try {
      await ensureLogDir()
      
      // 检查日志文件大小，如果超过 10MB 则清空
      const MAX_LOG_SIZE = 10 * 1024 * 1024 // 10MB
      if (existsSync(logFile)) {
        const stats = await stat(logFile)
        if (stats.size > MAX_LOG_SIZE) {
          await writeFile(logFile, `=== 日志文件过大，已清空于 ${new Date().toLocaleString('zh-CN')} ===\n\n`, 'utf-8')
        }
      }
      
      await appendFile(logFile, logBuffer.join(''), 'utf-8')
      logBuffer = []
    } catch (error) {
      console.error('[TerminalLogger] Failed to write log file:', error)
    }
  }

  // 添加日志到缓冲区
  const addLog = (message: string) => {
    logBuffer.push(message)
    // 每 100ms 或缓冲区超过 10 条时刷新
    if (logBuffer.length >= 10) {
      flushLogs()
    } else if (!flushTimer) {
      flushTimer = setTimeout(() => {
        flushLogs()
        flushTimer = null
      }, 100)
    }
  }

  return {
    name: 'terminal-logger',
    async buildStart() {
      // 构建时初始化日志文件
      await ensureLogDir()
      try {
        await writeFile(logFile, `=== 构建日志开始于 ${new Date().toLocaleString('zh-CN')} ===\n\n`, 'utf-8')
      } catch (error) {
        console.error('[TerminalLogger] Failed to initialize log file:', error)
      }
    },
    async configureServer(server) {
      // 开发服务器启动时初始化日志文件
      await ensureLogDir()
      try {
        await writeFile(logFile, `=== 开发日志开始于 ${new Date().toLocaleString('zh-CN')} ===\n\n`, 'utf-8')
        console.log('[TerminalLogger] 日志文件已初始化:', logFile)
      } catch (error) {
        console.error('[TerminalLogger] Failed to initialize log file:', error)
      }
      // 添加中间件来处理日志请求
      server.middlewares.use('/__vite_terminal_log', async (req, res, next) => {
        // 处理 OPTIONS 预检请求
        if ((req as any).method === 'OPTIONS') {
          res.writeHead(200, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type'
          })
          res.end()
          return
        }
        
        if ((req as any).method === 'POST') {
          let body = ''
          ;(req as any).on('data', (chunk: Buffer) => {
            body += chunk.toString()
          })
          ;(req as any).on('end', async () => {
            try {
              const data = JSON.parse(body)
              const { level, args } = data
              const timestamp = new Date().toLocaleString('zh-CN')
              const prefix = `[${timestamp}] [前端日志]`
              
              // 解析参数（可能是字符串化的 JSON）
              const parsedArgs = args.map((arg: string) => {
                try {
                  return JSON.parse(arg)
                } catch {
                  return arg
                }
              })
              
              // 格式化日志消息（用于文件）
              const formatArg = (arg: any): string => {
                if (arg === null) return 'null'
                if (arg === undefined) return 'undefined'
                if (typeof arg === 'object') {
                  try {
                    return JSON.stringify(arg, null, 2)
                  } catch {
                    return String(arg)
                  }
                }
                return String(arg)
              }
              
              const logMessage = `${prefix} ${parsedArgs.map(formatArg).join(' ')}\n`
              
              // 输出到终端
              switch (level) {
                case 'log':
                  console.log(prefix, ...parsedArgs)
                  break
                case 'warn':
                  console.warn(prefix, ...parsedArgs)
                  break
                case 'error':
                  console.error(prefix, ...parsedArgs)
                  break
                case 'info':
                  console.info(prefix, ...parsedArgs)
                  break
                case 'debug':
                  console.debug(prefix, ...parsedArgs)
                  break
                default:
                  console.log(prefix, ...parsedArgs)
              }
              
              // 保存到文件（供 Cursor agent 读取）
              addLog(`[${level.toUpperCase()}] ${logMessage}`)
              
              res.writeHead(200, { 
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'POST, OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type'
              })
              res.end(JSON.stringify({ success: true }))
            } catch (error) {
              console.error('[TerminalLogger] Error processing log:', error)
              res.writeHead(500, { 
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
              })
              res.end(JSON.stringify({ error: String(error) }))
            }
          })
        } else {
          next()
        }
      })
    },
    transformIndexHtml(html) {
      // 注入客户端脚本，拦截 console 方法
      // 注意：不使用 import.meta，因为这是传统脚本标签
      const script = `
        <script>
          (function() {
            // 只在开发环境运行（通过检查 hostname 或端口）
            const isDev = window.location.hostname === 'localhost' || 
                         window.location.hostname === '127.0.0.1' ||
                         window.location.port === '5173'
            
            if (isDev) {
              // 保存原始的 console 方法
              const originalLog = console.log
              const originalWarn = console.warn
              const originalError = console.error
              const originalInfo = console.info
              const originalDebug = console.debug
              
              // 发送日志到服务端
              const sendToTerminal = (level, args) => {
                try {
                  // 序列化参数
                  const serializedArgs = Array.from(args).map(arg => {
                    try {
                      if (typeof arg === 'object' || typeof arg === 'function') {
                        return JSON.stringify(arg, (key, value) => {
                          if (typeof value === 'function') {
                            return '[Function]'
                          }
                          if (value instanceof Error) {
                            return JSON.stringify({ 
                              name: value.name, 
                              message: value.message, 
                              stack: value.stack 
                            })
                          }
                          return value
                        }, 2)
                      }
                      return String(arg)
                    } catch (e) {
                      return String(arg)
                    }
                  })
                  
                  // 发送到服务端（使用 fetch，不阻塞）
                  fetch('/__vite_terminal_log', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ level, args: serializedArgs })
                  }).catch(() => {
                    // 静默失败，不影响原有功能
                  })
                } catch (e) {
                  // 静默失败
                }
              }
              
              // 重写 console.log
              console.log = function(...args) {
                originalLog.apply(console, args)
                sendToTerminal('log', args)
              }
              
              // 重写 console.warn
              console.warn = function(...args) {
                originalWarn.apply(console, args)
                sendToTerminal('warn', args)
              }
              
              // 重写 console.error
              console.error = function(...args) {
                originalError.apply(console, args)
                sendToTerminal('error', args)
              }
              
              // 重写 console.info
              console.info = function(...args) {
                originalInfo.apply(console, args)
                sendToTerminal('info', args)
              }
              
              // 重写 console.debug
              console.debug = function(...args) {
                originalDebug.apply(console, args)
                sendToTerminal('debug', args)
              }
              
              // 捕获未处理的错误
              window.addEventListener('error', (event) => {
                sendToTerminal('error', [
                  'Uncaught Error: ' + event.message,
                  'at ' + event.filename + ':' + event.lineno + ':' + event.colno,
                  event.error
                ])
              })
              
              // 捕获未处理的 Promise 拒绝
              window.addEventListener('unhandledrejection', (event) => {
                sendToTerminal('error', [
                  'Unhandled Promise Rejection:',
                  event.reason
                ])
              })
            }
          })()
        </script>
      `
      return html.replace('</head>', script + '</head>')
    },
    async buildEnd() {
      // 构建结束时刷新所有日志
      await flushLogs()
    }
  }
}

