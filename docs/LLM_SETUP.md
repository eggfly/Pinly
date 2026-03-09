# LLM配置快速指南

## 推荐方案：DeepSeek (中文支持最好) ⭐

### 1. 注册DeepSeek账号
访问 https://platform.deepseek.com/ 注册账号

### 2. 获取API Key
1. 登录后进入 "API Keys" 页面
2. 点击 "Create API Key"
3. 复制生成的API Key

### 3. 配置环境变量
在项目根目录创建 `.env` 文件：

```bash
VITE_LLM_PROVIDER=deepseek
VITE_DEEPSEEK_API_KEY=你的API_Key
```

### 4. 重启开发服务器
```bash
npm run dev
```

**注意：** 这是Vite开发服务器（Node.js），环境变量需要以 `VITE_` 开头才能在浏览器中访问。

## 备选方案1：Groq (免费且快速)

### 1. 注册Groq账号
访问 https://console.groq.com/ 注册账号（完全免费）

### 2. 获取API Key
1. 登录后进入 "API Keys" 页面
2. 点击 "Create API Key"
3. 复制生成的API Key

### 3. 配置环境变量
在项目根目录创建 `.env` 文件：

```bash
VITE_LLM_PROVIDER=groq
VITE_GROQ_API_KEY=你的API_Key
```

### 4. 重启开发服务器
```bash
npm run dev
```

## 备选方案2：Ollama (本地运行)

### 1. 安装Ollama
访问 https://ollama.ai/ 下载并安装

### 2. 拉取模型
```bash
ollama pull llama3.2
```

### 3. 配置环境变量
在 `.env` 文件中：
```bash
VITE_LLM_PROVIDER=ollama
```

### 4. 启动Ollama服务
确保Ollama运行在 `http://localhost:11434`（默认端口）

### 5. 重启开发服务器
```bash
npm run dev
```

## 验证配置

1. 打开应用，进入 "AI规划助手" 页面
2. 选择对应的LLM提供商
3. 输入测试需求，点击"开始AI规划"
4. 如果配置正确，应该能看到AI生成的规划结果

## 常见问题

**Q: DeepSeek API Key在哪里？**
A: 登录 https://platform.deepseek.com/ 后，在 "API Keys" 页面创建

**Q: Groq API Key在哪里？**
A: 登录 https://console.groq.com/ 后，在左侧菜单找到 "API Keys"

**Q: Ollama连接失败？**
A: 确保Ollama正在运行：`ollama list` 应该能正常执行

**Q: 如何切换LLM提供商？**
A: 修改 `.env` 文件中的 `VITE_LLM_PROVIDER` 值，或直接在UI中选择

**Q: 环境变量在哪里设置？**
A: 在项目根目录创建 `.env` 文件，Vite会自动读取。注意变量名必须以 `VITE_` 开头。

