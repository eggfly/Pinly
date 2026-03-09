/**
 * Ollama LLM服务实现
 * Ollama是本地运行的LLM，完全免费
 * 安装: https://ollama.ai/
 * 默认运行在 http://localhost:11434
 */

import { ILLMService, LLMMessage, LLMResponse, LLMConfig } from './types';

export class OllamaService implements ILLMService {
  private defaultConfig: LLMConfig = {
    provider: 'ollama',
    baseURL: 'http://localhost:11434',
    model: 'llama3.2', // 推荐使用llama3.2或qwen2.5
    temperature: 0.7,
    maxTokens: 2000,
  };

  async chat(
    messages: LLMMessage[],
    config?: Partial<LLMConfig>
  ): Promise<LLMResponse> {
    const finalConfig = { ...this.defaultConfig, ...config };
    const baseURL = finalConfig.baseURL || 'http://localhost:11434';

    try {
      const response = await fetch(`${baseURL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: finalConfig.model || 'llama3.2',
          messages: messages.map(msg => ({
            role: msg.role,
            content: msg.content,
          })),
          options: {
            temperature: finalConfig.temperature,
            num_predict: finalConfig.maxTokens,
          },
          stream: false,
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama API错误: ${response.statusText}`);
      }

      const data = await response.json();
      
      return {
        content: data.message?.content || '',
      };
    } catch (error) {
      return {
        content: '',
        error: error instanceof Error ? error.message : '未知错误。请确保Ollama已安装并运行在' + baseURL,
      };
    }
  }

  async streamChat(
    messages: LLMMessage[],
    onChunk: (chunk: string) => void,
    config?: Partial<LLMConfig>
  ): Promise<void> {
    const finalConfig = { ...this.defaultConfig, ...config };
    const baseURL = finalConfig.baseURL || 'http://localhost:11434';

    try {
      const response = await fetch(`${baseURL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: finalConfig.model || 'llama3.2',
          messages: messages.map(msg => ({
            role: msg.role,
            content: msg.content,
          })),
          options: {
            temperature: finalConfig.temperature,
            num_predict: finalConfig.maxTokens,
          },
          stream: true,
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama API错误: ${response.statusText}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('无法读取响应流');
      }

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n').filter(line => line.trim() !== '');

        for (const line of lines) {
          try {
            const json = JSON.parse(line);
            const content = json.message?.content || '';
            if (content) {
              onChunk(content);
            }
          } catch (e) {
            // 忽略解析错误
          }
        }
      }
    } catch (error) {
      throw error instanceof Error ? error : new Error('流式请求失败');
    }
  }
}

