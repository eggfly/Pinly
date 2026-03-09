/**
 * DeepSeek LLM服务实现
 * DeepSeek提供与OpenAI兼容的API，支持中文，价格实惠
 * 注册地址: https://platform.deepseek.com/
 * API文档: https://api-docs.deepseek.com/zh-cn/
 */

import { ILLMService, LLMMessage, LLMResponse, LLMConfig } from './types';

export class DeepSeekService implements ILLMService {
  private defaultConfig: LLMConfig = {
    provider: 'deepseek',
    baseURL: 'https://api.deepseek.com',
    model: 'deepseek-chat', // deepseek-chat 或 deepseek-reasoner（思考模式）
    temperature: 0.7,
    maxTokens: 2000,
  };

  async chat(
    messages: LLMMessage[],
    config?: Partial<LLMConfig>
  ): Promise<LLMResponse> {
    console.log('[DeepSeek] ========== 开始调用 DeepSeek API ==========');
    console.log('[DeepSeek] 时间:', new Date().toISOString());
    
    const finalConfig = { ...this.defaultConfig, ...config };
    const apiKey = finalConfig.apiKey || import.meta.env.VITE_DEEPSEEK_API_KEY;

    console.log('[DeepSeek] 配置信息:', {
      provider: finalConfig.provider,
      baseURL: finalConfig.baseURL || 'https://api.deepseek.com',
      model: finalConfig.model || 'deepseek-chat',
      temperature: finalConfig.temperature,
      maxTokens: finalConfig.maxTokens,
      hasApiKey: !!apiKey,
      apiKeyPrefix: apiKey ? `${apiKey.substring(0, 8)}...` : '未设置',
    });

    if (!apiKey) {
      console.error('[DeepSeek] ❌ API Key未配置');
      throw new Error('DeepSeek API Key未配置，请在环境变量中设置VITE_DEEPSEEK_API_KEY或传入apiKey');
    }

    const baseURL = finalConfig.baseURL || 'https://api.deepseek.com';
    const model = finalConfig.model || 'deepseek-chat';

    // 统计消息信息
    const messagesInfo = messages.map(msg => ({
      role: msg.role,
      contentLength: msg.content.length,
      contentPreview: msg.content.substring(0, 100) + '...',
    }));
    console.log('[DeepSeek] 消息统计:', {
      messageCount: messages.length,
      messages: messagesInfo,
      totalContentLength: messages.reduce((sum, msg) => sum + msg.content.length, 0),
    });

    const requestBody = {
      model: model,
      messages: messages.map(msg => ({
        role: msg.role,
        content: msg.content,
      })),
      temperature: finalConfig.temperature,
      max_tokens: finalConfig.maxTokens,
      stream: false,
    };

    console.log('[DeepSeek] 请求URL:', `${baseURL}/chat/completions`);
    console.log('[DeepSeek] 请求体:', {
      ...requestBody,
      messages: requestBody.messages.map(msg => ({
        role: msg.role,
        contentLength: msg.content.length,
      })),
    });

    const startTime = Date.now();

    // 检查是否在开发环境，使用代理
    const useProxy = import.meta.env.DEV;
    const requestUrl = useProxy 
      ? '/api/llm'  // 使用本地代理
      : `${baseURL}/chat/completions`;  // 直接调用（生产环境可能需要后端代理）

    try {
      console.log('[DeepSeek] 准备发送请求...');
      console.log('[DeepSeek] 使用代理:', useProxy);
      console.log('[DeepSeek] 请求URL:', requestUrl);
      
      // 构建请求体
      const requestBodyToSend = useProxy 
        ? { provider: 'deepseek', ...requestBody }  // 代理模式：包含提供商信息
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
        console.error('[DeepSeek] ❌ Fetch 请求失败:', fetchError);
        console.error('[DeepSeek] 错误类型:', fetchError.name);
        console.error('[DeepSeek] 错误消息:', fetchError.message);
        
        // 提供更详细的错误信息
        let errorMessage = '网络请求失败';
        if (fetchError.name === 'TypeError' && fetchError.message.includes('fetch')) {
          errorMessage = '无法连接到 DeepSeek API。可能的原因：\n' +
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

      const requestDuration = Date.now() - startTime;
      console.log('[DeepSeek] 请求耗时:', `${requestDuration}ms`);
      console.log('[DeepSeek] 响应状态:', response.status, response.statusText);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[DeepSeek] ❌ API错误响应:', errorText);
        console.error('[DeepSeek] 响应状态码:', response.status);
        console.error('[DeepSeek] 响应头:', Object.fromEntries(response.headers.entries()));
        
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { error: response.statusText };
        }
        
        // 根据状态码提供更详细的错误信息
        let errorMessage = `DeepSeek API错误 (${response.status}): ${errorData.error?.message || response.statusText}`;
        if (response.status === 401) {
          errorMessage = 'API Key 无效或未授权。请检查 VITE_DEEPSEEK_API_KEY 是否正确配置。';
        } else if (response.status === 429) {
          errorMessage = '请求频率过高，请稍后再试。';
        } else if (response.status === 500) {
          errorMessage = 'DeepSeek 服务器错误，请稍后再试。';
        }
        
        throw new Error(errorMessage);
      }

      const data = await response.json();
      
      console.log('[DeepSeek] ✅ 响应成功');
      console.log('[DeepSeek] 响应数据:', {
        hasChoices: !!data.choices,
        choicesCount: data.choices?.length || 0,
        usage: data.usage,
        responseLength: data.choices?.[0]?.message?.content?.length || 0,
      });

      if (data.usage) {
        console.log('[DeepSeek] Token使用情况:', {
          promptTokens: data.usage.prompt_tokens,
          completionTokens: data.usage.completion_tokens,
          totalTokens: data.usage.total_tokens,
        });
      }

      const result = {
        content: data.choices[0]?.message?.content || '',
        usage: data.usage ? {
          promptTokens: data.usage.prompt_tokens,
          completionTokens: data.usage.completion_tokens,
          totalTokens: data.usage.total_tokens,
        } : undefined,
      };

      console.log('[DeepSeek] 返回内容长度:', result.content.length);
      console.log('[DeepSeek] ========== API调用完成 ==========');
      
      return result;
    } catch (error) {
      const requestDuration = Date.now() - startTime;
      console.error('[DeepSeek] ❌ 请求失败，耗时:', `${requestDuration}ms`);
      console.error('[DeepSeek] 错误类型:', error instanceof Error ? error.constructor.name : typeof error);
      console.error('[DeepSeek] 错误消息:', error instanceof Error ? error.message : String(error));
      console.error('[DeepSeek] 错误堆栈:', error instanceof Error ? error.stack : '无堆栈信息');
      
      // 检查是否是网络错误
      if (error instanceof TypeError && error.message.includes('fetch')) {
        console.error('[DeepSeek] 这是网络连接错误，可能的原因：');
        console.error('[DeepSeek] 1. 网络连接问题');
        console.error('[DeepSeek] 2. CORS 策略（浏览器直接调用 API 可能被阻止）');
        console.error('[DeepSeek] 3. API 服务不可用');
        console.error('[DeepSeek] 建议：检查网络连接，或考虑使用代理服务器');
      }
      
      console.log('[DeepSeek] ========== API调用失败 ==========');
      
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
    const apiKey = finalConfig.apiKey || import.meta.env.VITE_DEEPSEEK_API_KEY;

    if (!apiKey) {
      throw new Error('DeepSeek API Key未配置');
    }

    const baseURL = finalConfig.baseURL || 'https://api.deepseek.com';
    const model = finalConfig.model || 'deepseek-chat';

    try {
      const response = await fetch(`${baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: model,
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
        throw new Error(`DeepSeek API错误: ${response.statusText}`);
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

