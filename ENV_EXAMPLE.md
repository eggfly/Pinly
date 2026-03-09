# 环境变量配置示例

在项目根目录创建 `.env` 文件，配置LLM API Key。

## DeepSeek (推荐)

```bash
VITE_LLM_PROVIDER=deepseek
VITE_DEEPSEEK_API_KEY=你的DeepSeek_API_Key
```

获取API Key: https://platform.deepseek.com/

## Groq

```bash
VITE_LLM_PROVIDER=groq
VITE_GROQ_API_KEY=你的Groq_API_Key
```

获取API Key: https://console.groq.com/

## Ollama (本地运行)

```bash
VITE_LLM_PROVIDER=ollama
# 无需API Key，但需要安装Ollama: https://ollama.ai/
```

## 注意事项

1. **Vite环境变量**：所有环境变量必须以 `VITE_` 开头才能在浏览器中访问
2. **开发服务器**：这是Vite开发服务器（Node.js），环境变量在 `.env` 文件中配置
3. **重启服务**：修改 `.env` 后需要重启开发服务器（`npm run dev`）
4. **安全提示**：不要将 `.env` 文件提交到Git仓库，它已添加到 `.gitignore`

