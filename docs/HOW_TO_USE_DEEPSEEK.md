# 如何触发 DeepSeek Token 推理

## 操作步骤

### 1. 配置环境变量

在项目根目录创建 `.env` 文件：

```bash
VITE_LLM_PROVIDER=deepseek
VITE_DEEPSEEK_API_KEY=你的API_Key
```

**获取API Key：**
1. 访问 https://platform.deepseek.com/
2. 注册/登录账号
3. 进入 "API Keys" 页面
4. 点击 "Create API Key"
5. 复制生成的API Key到 `.env` 文件

### 2. 启动开发服务器

```bash
npm run dev
```

**重要：** 修改 `.env` 文件后必须重启开发服务器才能生效！

### 3. 打开AI规划助手页面

1. 在浏览器中打开应用（通常是 http://localhost:5173）
2. 点击顶部导航栏的 **"AI规划助手"** 菜单项
3. 或直接访问 http://localhost:5173/#/ai

### 4. 选择DeepSeek提供商

在页面的 "LLM配置" 卡片中：
- 从下拉菜单选择 **"DeepSeek (推荐 - 中文支持好)"**
- 确认提示信息显示API Key已配置

### 5. 输入需求并触发推理

1. 在 "功能需求描述" 文本框中输入您的项目需求，例如：
   ```
   我需要连接：
   - 一个I2C温度传感器（BMP280）
   - 一个SPI显示屏（ST7789）
   - 两个PWM控制的LED
   - 一个UART调试接口
   ```

2. （可选）在 "约束条件" 中输入JSON格式的约束：
   ```json
   {
     "requiredPins": ["gpio21", "gpio22"],
     "forbiddenPins": ["gpio0"]
   }
   ```

3. 点击 **"开始AI规划"** 按钮

### 6. 查看日志

打开浏览器的开发者工具（F12），在 Console 标签页可以看到详细的日志：

```
[UI] ========== 用户触发AI规划 ==========
[UI] 选择的LLM提供商: deepseek
[LLMFactory] 创建LLM服务，提供商: deepseek
[DeepSeek] ========== 开始调用 DeepSeek API ==========
[DeepSeek] 配置信息: {...}
[DeepSeek] 消息统计: {...}
[DeepSeek] 请求URL: https://api.deepseek.com/chat/completions
[DeepSeek] Token使用情况: {...}
[DeepSeek] ========== API调用完成 ==========
```

## 日志说明

### UI层日志（[UI]）
- 用户操作记录
- 组件状态变化
- 错误信息

### LLM工厂日志（[LLMFactory]）
- LLM服务创建过程
- 默认提供商选择逻辑

### AI规划器日志（[AIPinPlanner]）
- 引脚规划流程
- 提示词构建
- 响应解析
- 冲突检测

### DeepSeek服务日志（[DeepSeek]）
- API请求详情
- 请求/响应数据
- Token使用统计
- 错误信息

## 验证Token是否被消耗

### 方法1：查看控制台日志

在浏览器控制台查找以下日志：
```
[DeepSeek] Token使用情况: {
  promptTokens: 1234,
  completionTokens: 567,
  totalTokens: 1801
}
```

### 方法2：查看DeepSeek平台

1. 登录 https://platform.deepseek.com/
2. 进入 "Usage" 或 "账单" 页面
3. 查看API调用记录和Token消耗

## 常见问题

### Q: 点击按钮后没有反应？
A: 
1. 检查浏览器控制台是否有错误
2. 确认 `.env` 文件中的API Key是否正确
3. 确认已重启开发服务器

### Q: 提示"API Key未配置"？
A:
1. 检查 `.env` 文件是否存在
2. 确认变量名是 `VITE_DEEPSEEK_API_KEY`（注意 `VITE_` 前缀）
3. 确认已重启开发服务器
4. 检查API Key是否正确复制（不要有多余空格）

### Q: 如何查看详细的请求和响应？
A: 打开浏览器开发者工具：
1. 按 F12 打开
2. 切换到 "Console" 标签查看日志
3. 切换到 "Network" 标签查看HTTP请求
   - 找到 `chat/completions` 请求
   - 查看 Request 和 Response 详情

### Q: Token消耗太快？
A:
1. 优化提示词长度（减少不必要的描述）
2. 降低 `maxTokens` 参数
3. 使用更便宜的模型（如 `deepseek-chat` 而非 `deepseek-reasoner`）

## 调试技巧

1. **查看完整日志**：所有关键步骤都有日志输出，按时间顺序查看
2. **检查网络请求**：在Network标签查看实际的HTTP请求和响应
3. **验证环境变量**：在控制台输入 `import.meta.env.VITE_DEEPSEEK_API_KEY` 查看是否加载
4. **测试API Key**：可以直接用curl测试：
   ```bash
   curl https://api.deepseek.com/chat/completions \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_API_KEY" \
     -d '{"model":"deepseek-chat","messages":[{"role":"user","content":"Hello"}]}'
   ```

