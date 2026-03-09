# LLM API 代理配置说明

## 概述

为了避免 CORS 问题，开发服务器会自动代理 LLM API 请求。前端不再直接调用 DeepSeek/Groq 等 API，而是通过开发服务器转发。

## 工作原理

```
浏览器 → /api/llm (本地代理) → DeepSeek/Groq API
```

1. 前端发送请求到 `/api/llm`
2. Vite 开发服务器接收请求
3. 服务器从环境变量读取 API Key
4. 服务器转发请求到实际的 LLM API
5. 服务器返回响应给前端

## 配置

### 1. 环境变量

在 `.env` 文件中配置 API Key：

```bash
# DeepSeek
VITE_DEEPSEEK_API_KEY=你的API_Key

# Groq
VITE_GROQ_API_KEY=你的API_Key

# OpenAI (可选)
VITE_OPENAI_API_KEY=你的API_Key
```

### 2. 重启开发服务器

修改 `.env` 后必须重启：

```bash
npm run dev
```

## 支持的提供商

- ✅ DeepSeek
- ✅ Groq
- ✅ OpenAI（如果配置）

## 优势

1. **解决 CORS 问题**：服务器端请求不受 CORS 限制
2. **保护 API Key**：API Key 只在服务器端使用，不会暴露给浏览器
3. **统一管理**：所有 LLM 请求都通过同一个代理

## 调试

### 查看代理日志

开发服务器控制台会显示：

```
[LLM Proxy] ✅ 代理服务器已启动，路径: /api/llm
[LLM Proxy] 收到请求，提供商: deepseek
[LLM Proxy] 转发请求到: https://api.deepseek.com/chat/completions
[LLM Proxy] 响应状态: 200
```

### 检查代理是否工作

1. 打开浏览器开发者工具（F12）
2. 切换到 Network 标签
3. 触发 AI 规划
4. 查找 `/api/llm` 请求
5. 查看请求和响应详情

## 生产环境

在生产环境中，你需要：

1. 配置后端服务器代理（类似开发环境的代理）
2. 或使用支持 CORS 的 API（如 Groq）
3. 或使用服务器端渲染（SSR）

## 故障排除

### 问题：代理未启动

**症状：** 控制台没有 `[LLM Proxy] ✅ 代理服务器已启动` 日志

**解决：** 检查 `vite.config.ts` 是否正确导入和使用了 `llmProxy()` 插件

### 问题：API Key 未找到

**症状：** 返回 500 错误，提示 "API Key 未配置"

**解决：** 
1. 检查 `.env` 文件是否存在
2. 确认环境变量名称正确（`VITE_DEEPSEEK_API_KEY`）
3. 重启开发服务器

### 问题：请求被拒绝

**症状：** 返回 400 或 500 错误

**解决：**
1. 查看开发服务器控制台的详细日志
2. 检查 API Key 是否有效
3. 确认网络连接正常

