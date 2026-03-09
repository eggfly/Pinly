/**
 * Vite 插件：LLM API 代理
 * 用于在开发环境中代理 LLM API 请求，避免 CORS 问题
 */

import type { Plugin } from 'vite';
import type { Connect } from 'vite';

export function llmProxy(): Plugin {
  return {
    name: 'llm-proxy',
    configureServer(server) {
      server.middlewares.use('/api/llm', async (req, res, next) => {
        // 处理 OPTIONS 预检请求
        if (req.method === 'OPTIONS') {
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
          res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
          res.writeHead(200);
          res.end();
          return;
        }

        // 只处理 POST 请求
        if (req.method !== 'POST') {
          return next();
        }

        try {
          // 读取请求体
          let body = '';
          req.on('data', (chunk) => {
            body += chunk.toString();
          });

          req.on('end', async () => {
            try {
              const requestData = JSON.parse(body);
              const { provider, ...apiRequest } = requestData;

              console.log('[LLM Proxy] 收到请求，提供商:', provider);
              console.log('[LLM Proxy] 请求路径:', req.url);

              // 根据提供商选择 API 端点
              let apiUrl: string;
              let apiKey: string | undefined;

              switch (provider) {
                case 'deepseek':
                  apiUrl = 'https://api.deepseek.com/chat/completions';
                  apiKey = process.env.VITE_DEEPSEEK_API_KEY;
                  break;
                case 'groq':
                  apiUrl = 'https://api.groq.com/openai/v1/chat/completions';
                  apiKey = process.env.VITE_GROQ_API_KEY;
                  break;
                case 'openai':
                  apiUrl = 'https://api.openai.com/v1/chat/completions';
                  apiKey = process.env.VITE_OPENAI_API_KEY;
                  break;
                default:
                  res.writeHead(400, { 'Content-Type': 'application/json' });
                  res.end(JSON.stringify({ error: `不支持的提供商: ${provider}` }));
                  return;
              }

              if (!apiKey) {
                console.error(`[LLM Proxy] ${provider} API Key 未配置`);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ 
                  error: `${provider} API Key 未配置，请在环境变量中设置` 
                }));
                return;
              }

              console.log(`[LLM Proxy] 转发请求到: ${apiUrl}`);
              console.log(`[LLM Proxy] 使用 API Key: ${apiKey.substring(0, 8)}...`);

              // 转发请求到实际的 API
              const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${apiKey}`,
                },
                body: JSON.stringify(apiRequest),
              });

              // 获取响应数据
              const responseData = await response.text();
              
              console.log(`[LLM Proxy] 响应状态: ${response.status}`);

              // 设置 CORS 头
              res.setHeader('Access-Control-Allow-Origin', '*');
              res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
              res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
              res.setHeader('Content-Type', 'application/json');
              res.writeHead(response.status);

              // 返回响应
              res.end(responseData);

            } catch (error) {
              console.error('[LLM Proxy] 处理请求时出错:', error);
              res.writeHead(500, { 
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
              });
              res.end(JSON.stringify({ 
                error: error instanceof Error ? error.message : '未知错误' 
              }));
            }
          });
        } catch (error) {
          console.error('[LLM Proxy] 读取请求体时出错:', error);
          next();
        }
      });


      console.log('[LLM Proxy] ✅ 代理服务器已启动，路径: /api/llm');
    },
  };
}

