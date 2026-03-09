# AI引脚规划助手使用指南

## 概述

AI引脚规划助手集成了大语言模型（LLM），能够智能地帮助您规划引脚分配、检测冲突并提供优化建议。

## 支持的LLM提供商

### 1. DeepSeek (推荐) ⭐⭐⭐

**优点：**
- 中文支持优秀
- 价格实惠
- 与OpenAI API兼容
- 支持思考模式（deepseek-reasoner）

**配置步骤：**
1. 访问 https://platform.deepseek.com/
2. 注册账号并获取API Key
3. 在项目根目录创建 `.env` 文件
4. 添加以下配置：
   ```
   VITE_LLM_PROVIDER=deepseek
   VITE_DEEPSEEK_API_KEY=your_api_key_here
   ```

**推荐模型：**
- `deepseek-chat` (默认，非思考模式)
- `deepseek-reasoner` (思考模式，适合复杂推理)

**API文档：** https://api-docs.deepseek.com/zh-cn/

### 2. Groq (免费且快速) ⭐

**优点：**
- 完全免费
- 响应速度快（使用专用AI加速硬件）
- 支持Llama 3等高质量模型
- 无需本地安装

**配置步骤：**
1. 访问 https://console.groq.com/
2. 注册账号并获取API Key
3. 在项目根目录创建 `.env` 文件
4. 添加以下配置：
   ```
   VITE_LLM_PROVIDER=groq
   VITE_GROQ_API_KEY=your_api_key_here
   ```

**推荐模型：**
- `llama-3.1-70b-versatile` (默认，效果最好)
- `llama-3.1-8b-instant` (速度更快)

### 3. Ollama (本地运行)

**优点：**
- 完全免费，无需API Key
- 数据完全本地处理，隐私安全
- 支持多种开源模型

**配置步骤：**
1. 访问 https://ollama.ai/ 下载并安装Ollama
2. 安装推荐的模型：
   ```bash
   ollama pull llama3.2
   # 或
   ollama pull qwen2.5
   ```
3. 确保Ollama运行在 `http://localhost:11434`
4. 在 `.env` 文件中设置：
   ```
   VITE_LLM_PROVIDER=ollama
   ```

**推荐模型：**
- `llama3.2` (默认)
- `qwen2.5` (中文支持更好)

## 使用方法

### 1. 基本使用

1. 打开"AI规划助手"页面
2. 选择LLM提供商（Groq或Ollama）
3. 在"功能需求描述"中输入您的项目需求，例如：
   ```
   我需要连接：
   - 一个I2C温度传感器（BMP280）
   - 一个SPI显示屏（ST7789，分辨率240x320）
   - 两个PWM控制的LED
   - 一个UART调试接口
   - 一个ADC读取电池电压
   ```
4. 点击"开始AI规划"
5. 等待AI分析并生成引脚分配方案
6. 查看规划结果和冲突检测
7. 点击"应用所有建议"或单独应用每个分配

### 2. 高级约束

您可以在"约束条件"中输入JSON格式的约束，例如：

```json
{
  "requiredPins": ["gpio21", "gpio22"],
  "forbiddenPins": ["gpio0", "gpio1"],
  "preferredFunctions": ["i2c", "spi"]
}
```

- `requiredPins`: 必须使用的引脚列表
- `forbiddenPins`: 禁止使用的引脚列表
- `preferredFunctions`: 优先考虑的功能类型

### 3. 冲突分析

如果AI检测到冲突，您可以：
1. 查看冲突统计和详细信息
2. 点击"AI分析冲突"按钮，获取AI的详细分析和解决建议
3. 根据建议调整引脚分配

## 功能特性

### 智能引脚规划
- 根据功能需求自动选择合适的引脚
- 考虑引脚的电气特性（电压、电流限制）
- 避免使用Strapping引脚和Flash/PSRAM引脚
- 优化引脚布局，便于PCB布线

### 冲突检测
- 自动检测引脚冲突
- 检测功能冲突（如I2C需要SDA和SCL成对）
- 检测电气冲突（电压、电流不兼容）
- 提供冲突严重程度分级

### AI分析建议
- 提供详细的规划说明
- 给出优化建议
- 针对冲突提供解决方案

## 最佳实践

1. **详细描述需求**：越详细的需求描述，AI生成的方案越准确
2. **使用约束条件**：如果有特殊要求，使用约束条件明确指定
3. **检查冲突**：即使AI规划后，也要仔细检查冲突检测结果
4. **逐步应用**：建议先应用部分分配，验证后再应用全部
5. **结合手动调整**：AI建议是辅助工具，最终决策需要结合您的实际需求

## 常见问题

### Q: Groq API Key在哪里获取？
A: 访问 https://console.groq.com/ 注册账号，在API Keys页面创建新的API Key。

### Q: Ollama连接失败怎么办？
A: 确保Ollama已安装并运行，可以通过 `ollama list` 命令检查。如果使用自定义端口，可以在 `.env` 中设置 `VITE_OLLAMA_BASE_URL`。

### Q: AI规划的结果不理想怎么办？
A: 可以尝试：
- 更详细地描述需求
- 使用约束条件明确指定要求
- 手动调整部分分配后重新规划
- 尝试不同的LLM提供商或模型

### Q: 支持哪些芯片？
A: 目前支持所有已注册的芯片，包括ESP32、ESP32-S3、RP2040等。AI会根据芯片特性自动调整规划策略。

## 技术架构

- **LLM服务层**：支持多个LLM提供商，可扩展
- **AI规划器**：封装引脚规划逻辑，生成结构化提示词
- **冲突检测**：结合传统规则检测和AI分析
- **UI组件**：提供友好的交互界面

## 贡献

欢迎提交Issue和Pull Request来改进AI引脚规划功能！

