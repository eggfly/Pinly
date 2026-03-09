# 故障排除指南

## "Failed to fetch" 错误

### 问题描述
在使用 AI 引脚规划功能时，可能会遇到 "Failed to fetch" 或 "网络请求失败" 的错误。

### 可能的原因和解决方案

#### 1. API Key 未配置或配置错误

**症状：**
- 错误消息包含 "API Key未配置"
- 或请求返回 401 未授权错误

**解决方案：**
1. 检查项目根目录是否有 `.env` 文件
2. 确认 `.env` 文件中包含：
   ```bash
   VITE_DEEPSEEK_API_KEY=你的API_Key
   ```
3. 确认 API Key 正确（没有多余空格、引号等）
4. **重要：修改 .env 后必须重启开发服务器**
   ```bash
   # 停止当前服务器（Ctrl+C）
   npm run dev
   ```

#### 2. 网络连接问题

**症状：**
- 错误消息包含 "无法连接到" 或 "网络请求失败"
- 浏览器控制台显示网络错误

**解决方案：**
1. 检查网络连接是否正常
2. 尝试访问 https://api.deepseek.com 确认服务可用
3. 检查防火墙或代理设置
4. 如果在公司网络，可能需要配置代理

#### 3. CORS 策略问题

**症状：**
- 浏览器控制台显示 CORS 相关错误
- 错误消息包含 "CORS" 或 "跨域"

**说明：**
DeepSeek API 支持 CORS，但如果遇到问题，可能需要：
1. 使用代理服务器
2. 或使用后端服务转发请求

**临时解决方案：**
- 切换到 Ollama（本地运行，无 CORS 问题）
- 或使用 Groq（通常 CORS 配置良好）

#### 4. API 服务暂时不可用

**症状：**
- 请求超时
- 返回 500 或 503 错误

**解决方案：**
1. 等待几分钟后重试
2. 检查 DeepSeek 服务状态页面
3. 尝试切换到其他 LLM 提供商

### 调试步骤

#### 步骤 1：检查环境变量

在浏览器控制台（F12）输入：
```javascript
import.meta.env.VITE_DEEPSEEK_API_KEY
```

如果返回 `undefined`，说明环境变量未正确加载。

#### 步骤 2：查看详细日志

1. 打开浏览器开发者工具（F12）
2. 切换到 Console 标签
3. 查找以 `[DeepSeek]` 开头的日志
4. 查看错误详情和请求信息

#### 步骤 3：检查网络请求

1. 打开浏览器开发者工具（F12）
2. 切换到 Network 标签
3. 触发 AI 规划
4. 查找 `chat/completions` 请求
5. 查看请求详情：
   - Status Code（状态码）
   - Request Headers（请求头）
   - Response（响应内容）

#### 步骤 4：验证 API Key

使用 curl 测试 API Key 是否有效：

```bash
curl https://api.deepseek.com/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -d '{
    "model": "deepseek-chat",
    "messages": [{"role": "user", "content": "Hello"}]
  }'
```

如果返回 401，说明 API Key 无效。

### 常见错误代码

| 状态码 | 含义 | 解决方案 |
|--------|------|----------|
| 401 | 未授权 | 检查 API Key 是否正确 |
| 429 | 请求频率过高 | 等待后重试 |
| 500 | 服务器错误 | 稍后重试或联系支持 |
| - | Failed to fetch | 检查网络连接和 CORS 设置 |

### 替代方案

如果 DeepSeek 无法使用，可以尝试：

1. **Groq**（推荐）
   - 免费且快速
   - 配置：`VITE_LLM_PROVIDER=groq` 和 `VITE_GROQ_API_KEY=...`

2. **Ollama**（本地）
   - 完全免费，无需 API Key
   - 配置：`VITE_LLM_PROVIDER=ollama`
   - 需要安装 Ollama：https://ollama.ai/

### 获取帮助

如果以上方法都无法解决问题：

1. 查看浏览器控制台的完整错误日志
2. 检查 Network 标签的请求详情
3. 在 GitHub Issues 中报告问题，附上：
   - 错误消息
   - 浏览器控制台日志
   - 网络请求详情（隐藏 API Key）

