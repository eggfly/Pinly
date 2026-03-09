/**
 * Groq LLM服务实现
 * Groq提供免费的API，速度快，支持Llama 3等模型
 * 注册地址: https://console.groq.com/
 */

import { ILLMService, LLMMessage, LLMResponse, LLMConfig } from './types';

export class GroqService implements ILLMService {
  private defaultConfig: LLMConfig = {
    provider: 'groq',
    model: 'llama-3.1-70b-versatile', // 免费且效果好的模型
    temperature: 0.7,
    maxTokens: 2000,
  };

  async chat(
    messages: LLMMessage[],
    config?: Partial<LLMConfig>
  ): Promise<LLMResponse> {
    const finalConfig = { ...this.defaultConfig, ...config };
    const apiKey = finalConfig.apiKey || import.meta.env.VITE_GROQ_API_KEY;

    if (!apiKey) {
      throw new Error('Groq API Key未配置，请在环境变量中设置VITE_GROQ_API_KEY或传入apiKey');
    }

    // 检查是否在开发环境，使用代理
    const useProxy = import.meta.env.DEV;
    const requestUrl = useProxy 
      ? '/api/llm'  // 使用本地代理
      : 'https://api.groq.com/openai/v1/chat/completions';  // 直接调用

    const requestBody = {
      model: finalConfig.model || 'llama-3.1-70b-versatile',
      messages: messages.map(msg => ({
        role: msg.role,
        content: msg.content,
      })),
      temperature: finalConfig.temperature,
      max_tokens: finalConfig.maxTokens,
    };

    console.log('[Groq] 准备发送请求...');
    console.log('[Groq] 使用代理:', useProxy);
    console.log('[Groq] 请求URL:', requestUrl);

    try {
      // 构建请求体
      const requestBodyToSend = useProxy 
        ? { provider: 'groq', ...requestBody }  // 代理模式：包含提供商信息
        : requestBody;  // 直接模式：使用原始请求体

      const fetchOptions: RequestInit = {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBodyToSend),
      };

      // 如果不是代理模式，添加认证头
      if (!useProxy) {
        fetchOptions.headers = {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        };
      }

      const response = await fetch(requestUrl, fetchOptions).catch((fetchError) => {
        // 捕获网络错误（如 CORS、连接失败等）
        console.error('[Groq] ❌ Fetch 请求失败:', fetchError);
        console.error('[Groq] 错误类型:', fetchError.name);
        console.error('[Groq] 错误消息:', fetchError.message);
        
        // 提供更详细的错误信息
        let errorMessage = '网络请求失败';
        if (fetchError.name === 'TypeError' && fetchError.message.includes('fetch')) {
          errorMessage = '无法连接到 Groq API。可能的原因：\n' +
            '1. 网络连接问题\n' +
            '2. CORS 策略阻止（如果从浏览器直接调用）\n' +
            '3. API 服务暂时不可用\n' +
            '4. 防火墙或代理设置问题';
        } else if (fetchError.message.includes('Failed to fetch')) {
          errorMessage = '请求失败。请检查：\n' +
            '1. 网络连接是否正常\n' +
            '2. API Key 是否正确配置\n' +
            '3. 是否需要在服务器端设置代理';
        }
        
        throw new Error(errorMessage);
      });

      console.log('[Groq] 响应状态:', response.status, response.statusText);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[Groq] ❌ API错误响应:', errorText);
        
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { error: response.statusText };
        }
        
        // 根据状态码提供更详细的错误信息
        let errorMessage = `Groq API错误 (${response.status}): ${errorData.error?.message || response.statusText}`;
        if (response.status === 401) {
          errorMessage = 'API Key 无效或未授权。请检查 VITE_GROQ_API_KEY 是否正确配置。';
        } else if (response.status === 429) {
          errorMessage = '请求频率过高，请稍后再试。';
        } else if (response.status === 500) {
          errorMessage = 'Groq 服务器错误，请稍后再试。';
        }
        
        throw new Error(errorMessage);
      }

      const data = await response.json();
      
      console.log('[Groq] ✅ 响应成功');
      if (data.usage) {
        console.log('[Groq] Token使用情况:', {
          promptTokens: data.usage.prompt_tokens,
          completionTokens: data.usage.completion_tokens,
          totalTokens: data.usage.total_tokens,
        });
      }
      
      return {
        content: data.choices[0]?.message?.content || '',
        usage: data.usage ? {
          promptTokens: data.usage.prompt_tokens,
          completionTokens: data.usage.completion_tokens,
          totalTokens: data.usage.total_tokens,
        } : undefined,
      };
    } catch (error) {
      console.error('[Groq] ❌ 请求失败');
      console.error('[Groq] 错误详情:', error);
      // 重新抛出错误，让上层处理
      throw error;
    }
  }

  async streamChat(
    messages: LLMMessage[],
    onChunk: (chunk: string) => void,
    config?: Partial<LLMConfig>
  ): Promise<void> {
    const finalConfig = { ...this.defaultConfig, ...config };
    const apiKey = finalConfig.apiKey || import.meta.env.VITE_GROQ_API_KEY;

    if (!apiKey) {
      throw new Error('Groq API Key未配置');
    }

    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: finalConfig.model || 'llama-3.1-70b-versatile',
          messages: messages.map(msg => ({
            role: msg.role,
            content: msg.content,
          })),
          temperature: finalConfig.temperature,
          max_tokens: finalConfig.maxTokens,
          stream: true,
        }),
      });

      if (!response.ok) {
        throw new Error(`Groq API错误: ${response.statusText}`);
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
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;

            try {
              const json = JSON.parse(data);
              const content = json.choices[0]?.delta?.content || '';
              if (content) {
                onChunk(content);
              }
            } catch (e) {
              // 忽略解析错误
            }
          }
        }
      }
    } catch (error) {
      throw error instanceof Error ? error : new Error('流式请求失败');
    }
  }
}

