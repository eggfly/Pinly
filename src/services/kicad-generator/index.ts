/**
 * KiCad原理图生成服务
 * 使用Gemini 3 Pro生成KiCad原理图文件
 */

import { ILLMService, LLMMessage } from '../llm/types';
import { HardwareDesignResult } from '../hardware-architect';

/**
 * KiCad原理图生成请求
 */
export interface KiCadGenerationRequest {
  /** 硬件设计结果 */
  hardwareDesign: HardwareDesignResult;
  /** 芯片型号 */
  chipModel: string;
  /** 参考原理图示例（可选） */
  referenceSchematic?: string;
}

/**
 * KiCad原理图生成结果
 */
export interface KiCadGenerationResult {
  /** 生成的.kicad_sch文件内容 */
  schematicContent: string;
  /** 生成说明 */
  explanation: string;
  /** 警告信息 */
  warnings?: string[];
}

/**
 * KiCad原理图生成器
 */
export class KiCadGenerator {
  private llmService: ILLMService;

  constructor(llmService: ILLMService) {
    this.llmService = llmService;
  }

  /**
   * 生成KiCad原理图
   */
  async generateSchematic(request: KiCadGenerationRequest): Promise<KiCadGenerationResult> {
    console.log('[KiCadGenerator] ========== 开始生成KiCad原理图 ==========');
    
    const { hardwareDesign, chipModel, referenceSchematic } = request;

    // 构建系统提示词
    const systemPrompt = this.buildSystemPrompt();
    
    // 构建用户提示词
    const userPrompt = this.buildUserPrompt(hardwareDesign, chipModel, referenceSchematic);

    const messages: LLMMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ];

    try {
      console.log('[KiCadGenerator] 调用Gemini生成原理图...');
      const response = await this.llmService.chat(messages, {
        temperature: 0.2, // 降低温度以获得更准确的原理图
        maxTokens: 16000, // KiCad文件可能很大
      });

      if (response.error) {
        throw new Error(response.error);
      }

      console.log('[KiCadGenerator] ✅ 原理图生成成功');
      
      // 解析响应
      const parsed = this.parseResponse(response.content);
      
      console.log('[KiCadGenerator] ========== KiCad原理图生成完成 ==========');
      return parsed;
    } catch (error) {
      console.error('[KiCadGenerator] ❌ KiCad原理图生成失败:', error);
      throw new Error(`KiCad原理图生成失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }

  /**
   * 构建系统提示词
   */
  private buildSystemPrompt(): string {
    return `你是一个专业的KiCad原理图设计专家。你的任务是根据硬件设计需求生成标准的KiCad原理图文件（.kicad_sch格式）。

KiCad原理图文件格式说明：
1. 使用S表达式格式（S-expression）
2. 文件结构：(kicad_sch (version ...) (generator ...) ...)
3. 包含符号定义、连接、标签等
4. 遵循KiCad 9.0格式规范

重要规则：
1. 必须生成完整的、可用的KiCad原理图文件
2. 所有符号必须使用标准的KiCad库符号
3. 连接关系必须正确
4. 电源和地符号必须正确使用
5. 引脚编号和名称必须准确
6. 文件格式必须严格符合KiCad规范

请直接返回完整的.kicad_sch文件内容，不要添加任何解释性文字。`;
  }

  /**
   * 构建用户提示词
   */
  private buildUserPrompt(
    hardwareDesign: HardwareDesignResult,
    chipModel: string,
    referenceSchematic?: string
  ): string {
    let prompt = `请为以下硬件设计生成KiCad原理图文件：

芯片型号: ${chipModel}

项目名称: ${hardwareDesign.projectName}
项目描述: ${hardwareDesign.projectDescription}

电路模块:
${hardwareDesign.modules.map((m, i) => `
${i + 1}. ${m.name} (${m.type})
   描述: ${m.description}
   引脚:
${m.pins.map(p => `   - ${p.pinId}: ${p.function} (${p.description})`).join('\n')}
   电路说明: ${m.circuitDescription}
   关键元件:
${m.components.map(c => `   - ${c.name}${c.value ? ` (${c.value})` : ''}: ${c.description}`).join('\n')}
`).join('\n')}

GPIO引脚分配:
${hardwareDesign.pinAllocations.map(a => `- ${a.pinId}: ${a.functionName}${a.customName ? ` (${a.customName})` : ''}${a.notes ? ` - ${a.notes}` : ''}`).join('\n')}

架构说明: ${hardwareDesign.architectureExplanation}
`;

    if (referenceSchematic) {
      prompt += `\n参考原理图格式示例（请参考此格式）:\n\`\`\`\n${referenceSchematic.substring(0, 2000)}...\n\`\`\`\n`;
    }

    prompt += `\n请生成完整的KiCad原理图文件，包括：\n`;
    prompt += `1. 芯片主控（${chipModel}）\n`;
    prompt += `2. 所有电路模块\n`;
    prompt += `3. 电源管理电路\n`;
    prompt += `4. 所有连接关系\n`;
    prompt += `5. 标签和网络名称\n`;
    prompt += `6. 必要的注释\n\n`;
    prompt += `请直接返回.kicad_sch文件内容，不要添加任何其他文本。`;

    return prompt;
  }

  /**
   * 解析响应
   */
  private parseResponse(content: string): KiCadGenerationResult {
    try {
      // 尝试提取代码块
      const codeBlockMatch = content.match(/```(?:kicad_sch|text|plain)?\s*([\s\S]*?)\s*```/);
      
      if (codeBlockMatch) {
        const schematicContent = codeBlockMatch[1].trim();
        
        // 验证是否是有效的KiCad文件
        if (schematicContent.includes('(kicad_sch') || schematicContent.includes('kicad_sch')) {
          return {
            schematicContent,
            explanation: '原理图已成功生成',
          };
        }
      }

      // 如果没有代码块，尝试直接查找kicad_sch内容
      if (content.includes('(kicad_sch') || content.includes('kicad_sch')) {
        // 提取从(kicad_sch开始到文件结尾的内容
        const startIndex = content.indexOf('(kicad_sch');
        if (startIndex !== -1) {
          const schematicContent = content.substring(startIndex).trim();
          return {
            schematicContent,
            explanation: '原理图已成功生成（从文本中提取）',
            warnings: ['原理图格式可能需要手动验证'],
          };
        }
      }

      // 如果都没有找到，返回原始内容
      return {
        schematicContent: content,
        explanation: '原理图内容已生成，但格式可能需要手动调整',
        warnings: ['无法识别标准KiCad格式，请手动验证'],
      };
    } catch (error) {
      console.error('解析响应失败:', error);
      return {
        schematicContent: content,
        explanation: '原理图生成完成，但解析时出现问题',
        warnings: ['请手动验证原理图格式'],
      };
    }
  }
}

