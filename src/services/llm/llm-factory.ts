/**
 * LLM服务工厂
 * 根据配置创建对应的LLM服务实例
 */

import { ILLMService, LLMProvider, LLMConfig } from './types';
import { GroqService } from './groq-service';
import { OllamaService } from './ollama-service';
import { DeepSeekService } from './deepseek-service';
import { GeminiService } from './gemini-service';

export class LLMFactory {
  /**
   * 创建LLM服务实例
   */
  static create(provider: LLMProvider, _config?: Partial<LLMConfig>): ILLMService {
    console.log('[LLMFactory] 创建LLM服务，提供商:', provider);
    
    let service: ILLMService;
    switch (provider) {
      case 'groq':
        console.log('[LLMFactory] 创建Groq服务');
        service = new GroqService();
        break;
      case 'ollama':
        console.log('[LLMFactory] 创建Ollama服务');
        service = new OllamaService();
        break;
      case 'deepseek':
        console.log('[LLMFactory] 创建DeepSeek服务');
        service = new DeepSeekService();
        break;
      case 'gemini':
        console.log('[LLMFactory] 创建Gemini服务');
        service = new GeminiService();
        break;
      case 'openai':
        // TODO: 实现OpenAI服务
        throw new Error('OpenAI服务暂未实现，请使用Groq、Ollama或DeepSeek');
      case 'anthropic':
        // TODO: 实现Anthropic服务
        throw new Error('Anthropic服务暂未实现，请使用Groq、Ollama、DeepSeek或Gemini');
      default:
        throw new Error(`不支持的LLM提供商: ${provider}`);
    }
    
    console.log('[LLMFactory] LLM服务创建成功');
    return service;
  }

  /**
   * 从环境变量或配置获取默认提供商
   */
  static getDefaultProvider(): LLMProvider {
    console.log('[LLMFactory] 获取默认LLM提供商...');
    
    // 优先检查环境变量
    const envProvider = import.meta.env.VITE_LLM_PROVIDER as LLMProvider;
    console.log('[LLMFactory] 环境变量 VITE_LLM_PROVIDER:', envProvider);
    
    if (envProvider && ['groq', 'ollama', 'openai', 'anthropic', 'deepseek', 'gemini'].includes(envProvider)) {
      console.log('[LLMFactory] 使用环境变量指定的提供商:', envProvider);
      return envProvider;
    }

    // 检查是否有DeepSeek API Key
    const hasDeepSeekKey = !!import.meta.env.VITE_DEEPSEEK_API_KEY;
    console.log('[LLMFactory] 检查DeepSeek API Key:', hasDeepSeekKey);
    if (hasDeepSeekKey) {
      console.log('[LLMFactory] 使用DeepSeek作为默认提供商');
      return 'deepseek';
    }

    // 检查是否有Groq API Key
    const hasGroqKey = !!import.meta.env.VITE_GROQ_API_KEY;
    console.log('[LLMFactory] 检查Groq API Key:', hasGroqKey);
    if (hasGroqKey) {
      console.log('[LLMFactory] 使用Groq作为默认提供商');
      return 'groq';
    }

    // 默认使用Ollama（本地，无需API Key）
    console.log('[LLMFactory] 使用Ollama作为默认提供商（无需API Key）');
    return 'ollama';
  }

  /**
   * 创建默认的LLM服务
   */
  static createDefault(): ILLMService {
    const provider = this.getDefaultProvider();
    return this.create(provider);
  }
}

