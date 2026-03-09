/**
 * LLM服务类型定义
 */

/**
 * LLM提供商类型
 */
export type LLMProvider = 'groq' | 'ollama' | 'openai' | 'anthropic' | 'deepseek' | 'gemini';

/**
 * LLM配置
 */
export interface LLMConfig {
  provider: LLMProvider;
  apiKey?: string;
  baseURL?: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

/**
 * LLM消息
 */
export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/**
 * LLM响应
 */
export interface LLMResponse {
  content: string;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
  error?: string;
}

/**
 * LLM服务接口
 */
export interface ILLMService {
  chat(messages: LLMMessage[], config?: Partial<LLMConfig>): Promise<LLMResponse>;
  streamChat(
    messages: LLMMessage[],
    onChunk: (chunk: string) => void,
    config?: Partial<LLMConfig>
  ): Promise<void>;
}

