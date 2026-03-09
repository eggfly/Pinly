/**
 * Google Gemini LLM服务实现
 * 支持Gemini 3 Pro等模型
 * 注册地址: https://makersuite.google.com/app/apikey
 */

import { ILLMService, LLMMessage, LLMResponse, LLMConfig } from './types';

export class GeminiService implements ILLMService {
  private defaultConfig: LLMConfig = {
    provider: 'gemini',
    model: 'gemini-2.0-flash-exp', // Gemini 3 Pro 或最新模型
    temperature: 0.7,
    maxTokens: 8000,
  };

  async chat(
    messages: LLMMessage[],
    config?: Partial<LLMConfig>
  ): Promise<LLMResponse> {
    const finalConfig = { ...this.defaultConfig, ...config };
    const apiKey = finalConfig.apiKey || import.meta.env.VITE_GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error('Gemini API Key未配置，请在环境变量中设置VITE_GEMINI_API_KEY或传入apiKey');
    }

    // Gemini API endpoint
    const model = finalConfig.model || 'gemini-2.0-flash-exp';
    const requestUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    // 转换消息格式为Gemini格式
    // Gemini使用parts数组，每个消息包含role和parts
    const contents: any[] = [];
    let systemInstruction = '';
    
    // 提取system消息作为systemInstruction
    const userMessages = messages.filter(msg => {
      if (msg.role === 'system') {
        systemInstruction = msg.content;
        return false;
      }
      return true;
    });

    // 构建contents数组
    for (const msg of userMessages) {
      if (msg.role === 'user') {
        contents.push({
          role: 'user',
          parts: [{ text: msg.content }]
        });
      } else if (msg.role === 'assistant') {
        contents.push({
          role: 'model',
          parts: [{ text: msg.content }]
        });
      }
    }

    const requestBody: any = {
      contents,
      generationConfig: {
        temperature: finalConfig.temperature || 0.7,
        maxOutputTokens: finalConfig.maxTokens || 8000,
      },
    };

    // 如果有system instruction，添加到请求中
    if (systemInstruction) {
      requestBody.systemInstruction = {
        parts: [{ text: systemInstruction }]
      };
    }

    console.log('[Gemini] 准备发送请求...');
    console.log('[Gemini] 模型:', model);
    console.log('[Gemini] 请求URL:', requestUrl.replace(apiKey, '***'));

    try {
      const response = await fetch(requestUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      }).catch((fetchError) => {
        console.error('[Gemini] ❌ Fetch 请求失败:', fetchError);
        let errorMessage = '网络请求失败';
        if (fetchError.name === 'TypeError' && fetchError.message.includes('fetch')) {
          errorMessage = '无法连接到 Gemini API。可能的原因：\n' +
            '1. 网络连接问题\n' +
            '2. CORS 策略阻止（如果从浏览器直接调用）\n' +
            '3. API 服务暂时不可用\n' +
            '4. 防火墙或代理设置问题';
        }
        throw new Error(errorMessage);
      });

      console.log('[Gemini] 响应状态:', response.status, response.statusText);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[Gemini] ❌ API错误响应:', errorText);
        
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { error: response.statusText };
        }
        
        let errorMessage = `Gemini API错误 (${response.status}): ${errorData.error?.message || response.statusText}`;
        if (response.status === 401) {
          errorMessage = 'API Key 无效或未授权。请检查 VITE_GEMINI_API_KEY 是否正确配置。';
        } else if (response.status === 429) {
          errorMessage = '请求频率过高，请稍后再试。';
        } else if (response.status === 500) {
          errorMessage = 'Gemini 服务器错误，请稍后再试。';
        }
        
        throw new Error(errorMessage);
      }

      const data = await response.json();
      
      console.log('[Gemini] ✅ 响应成功');
      
      const content = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      
      if (data.usageMetadata) {
        console.log('[Gemini] Token使用情况:', {
          promptTokens: data.usageMetadata.promptTokenCount,
          completionTokens: data.usageMetadata.candidatesTokenCount,
          totalTokens: data.usageMetadata.totalTokenCount,
        });
      }
      
      return {
        content,
        usage: data.usageMetadata ? {
          promptTokens: data.usageMetadata.promptTokenCount,
          completionTokens: data.usageMetadata.candidatesTokenCount,
          totalTokens: data.usageMetadata.totalTokenCount,
        } : undefined,
      };
    } catch (error) {
      console.error('[Gemini] ❌ 请求失败');
      console.error('[Gemini] 错误详情:', error);
      throw error;
    }
  }

  async streamChat(
    messages: LLMMessage[],
    onChunk: (chunk: string) => void,
    config?: Partial<LLMConfig>
  ): Promise<void> {
    const finalConfig = { ...this.defaultConfig, ...config };
    const apiKey = finalConfig.apiKey || import.meta.env.VITE_GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error('Gemini API Key未配置');
    }

    const model = finalConfig.model || 'gemini-2.0-flash-exp';
    const requestUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?key=${apiKey}`;

    // 转换消息格式为Gemini格式
    const contents: any[] = [];
    let systemInstruction = '';
    
    const userMessages = messages.filter(msg => {
      if (msg.role === 'system') {
        systemInstruction = msg.content;
        return false;
      }
      return true;
    });

    for (const msg of userMessages) {
      if (msg.role === 'user') {
        contents.push({
          role: 'user',
          parts: [{ text: msg.content }]
        });
      } else if (msg.role === 'assistant') {
        contents.push({
          role: 'model',
          parts: [{ text: msg.content }]
        });
      }
    }

    const requestBody: any = {
      contents,
      generationConfig: {
        temperature: finalConfig.temperature || 0.7,
        maxOutputTokens: finalConfig.maxTokens || 8000,
      },
    };

    if (systemInstruction) {
      requestBody.systemInstruction = {
        parts: [{ text: systemInstruction }]
      };
    }

    try {
      const response = await fetch(requestUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`Gemini API错误: ${response.statusText}`);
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
              const content = json.candidates?.[0]?.content?.parts?.[0]?.text || '';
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

