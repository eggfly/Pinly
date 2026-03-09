/**
 * 硬件架构设计服务
 * 使用AI设计硬件电路模块和GPIO引脚规划
 */

import { ILLMService, LLMMessage } from '../llm/types';
import { IChip, PinAllocation } from '../../core/types';

/**
 * 硬件设计需求
 */
export interface HardwareDesignRequest {
  /** 芯片实例 */
  chip: IChip;
  /** 用户需求描述（自然语言） */
  requirements: string;
  /** 约束条件（可选） */
  constraints?: {
    /** 必须使用的引脚 */
    requiredPins?: string[];
    /** 禁止使用的引脚 */
    forbiddenPins?: string[];
    /** 优先考虑的功能 */
    preferredFunctions?: string[];
  };
}

/**
 * 电路模块定义
 */
export interface CircuitModule {
  /** 模块名称 */
  name: string;
  /** 模块类型 */
  type: 'power' | 'communication' | 'sensor' | 'display' | 'storage' | 'other';
  /** 模块描述 */
  description: string;
  /** 使用的引脚 */
  pins: {
    pinId: string;
    function: string;
    description: string;
  }[];
  /** 电路原理说明 */
  circuitDescription: string;
  /** 关键元件列表 */
  components: {
    name: string;
    value?: string;
    description: string;
  }[];
}

/**
 * 硬件架构设计结果
 */
export interface HardwareDesignResult {
  /** 项目名称 */
  projectName: string;
  /** 项目描述 */
  projectDescription: string;
  /** 电路模块列表 */
  modules: CircuitModule[];
  /** GPIO引脚分配 */
  pinAllocations: PinAllocation[];
  /** 架构说明 */
  architectureExplanation: string;
  /** 设计建议 */
  recommendations?: string[];
  /** 架构图描述（Mermaid格式） */
  architectureDiagram?: string;
}

/**
 * 硬件架构师
 */
export class HardwareArchitect {
  private llmService: ILLMService;

  constructor(llmService: ILLMService) {
    this.llmService = llmService;
  }

  /**
   * 设计硬件架构
   */
  async designHardware(request: HardwareDesignRequest): Promise<HardwareDesignResult> {
    console.log('[HardwareArchitect] ========== 开始硬件架构设计 ==========');
    
    const { chip, requirements, constraints } = request;
    const chipMetadata = chip.getMetadata();
    const pins = chip.getPins();

    // 构建系统提示词
    const systemPrompt = this.buildSystemPrompt(chip);
    
    // 构建用户提示词
    const userPrompt = this.buildUserPrompt(chip, requirements, constraints);

    const messages: LLMMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ];

    try {
      console.log('[HardwareArchitect] 调用LLM服务...');
      const response = await this.llmService.chat(messages, {
        temperature: 0.3,
        maxTokens: 8000,
      });

      if (response.error) {
        throw new Error(response.error);
      }

      console.log('[HardwareArchitect] ✅ LLM响应成功');
      
      // 解析LLM响应
      const parsed = this.parseLLMResponse(response.content, chip);
      
      console.log('[HardwareArchitect] ========== 硬件架构设计完成 ==========');
      return parsed;
    } catch (error) {
      console.error('[HardwareArchitect] ❌ 硬件架构设计失败:', error);
      throw new Error(`硬件架构设计失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }

  /**
   * 构建系统提示词
   */
  private buildSystemPrompt(chip: IChip): string {
    const metadata = chip.getMetadata();
    
    return `你是一个专业的硬件架构师和嵌入式系统设计专家。你的任务是帮助用户设计完整的硬件电路架构，包括：

1. 电路模块设计（电源、通信、传感器、显示屏等）
2. GPIO引脚规划
3. 硬件架构图
4. 关键元件选型建议

当前芯片信息:
- 型号: ${metadata.name} (${metadata.model})
- 系列: ${metadata.family}
- 描述: ${metadata.description || '无'}

芯片规格:
${metadata.specifications ? JSON.stringify(metadata.specifications, null, 2) : '无'}

请以JSON格式返回结果，格式如下:
{
  "projectName": "项目名称",
  "projectDescription": "项目详细描述",
  "modules": [
    {
      "name": "模块名称",
      "type": "power|communication|sensor|display|storage|other",
      "description": "模块功能描述",
      "pins": [
        {
          "pinId": "引脚ID",
          "function": "功能名称",
          "description": "引脚用途说明"
        }
      ],
      "circuitDescription": "电路原理说明",
      "components": [
        {
          "name": "元件名称",
          "value": "元件值（如10k, 100nF等）",
          "description": "元件用途"
        }
      ]
    }
  ],
  "pinAllocations": [
    {
      "pinId": "引脚ID",
      "functionName": "功能名称",
      "customName": "自定义名称",
      "notes": "备注"
    }
  ],
  "architectureExplanation": "整体架构说明",
  "recommendations": ["建议1", "建议2"],
  "architectureDiagram": "Mermaid格式的架构图代码"
}`;
  }

  /**
   * 构建用户提示词
   */
  private buildUserPrompt(
    chip: IChip,
    requirements: string,
    constraints?: HardwareDesignRequest['constraints']
  ): string {
    const pins = chip.getPins();
    
    let prompt = `用户需求: ${requirements}\n\n`;

    if (constraints) {
      prompt += `约束条件:\n`;
      if (constraints.requiredPins?.length) {
        prompt += `- 必须使用的引脚: ${constraints.requiredPins.join(', ')}\n`;
      }
      if (constraints.forbiddenPins?.length) {
        prompt += `- 禁止使用的引脚: ${constraints.forbiddenPins.join(', ')}\n`;
      }
      if (constraints.preferredFunctions?.length) {
        prompt += `- 优先考虑的功能: ${constraints.preferredFunctions.join(', ')}\n`;
      }
      prompt += '\n';
    }

    prompt += `可用引脚信息（共${pins.length}个）:\n`;
    pins.forEach((pin, index) => {
      const functions: string[] = [];
      pin.signals.forEach(s => {
        if (s.type === 'i2c') {
          functions.push(`I2C${s.bus !== undefined ? s.bus : 0}_${s.signal}`);
        } else if (s.type === 'spi') {
          functions.push(`SPI${s.bus !== undefined ? s.bus : 0}_${s.signal}`);
        } else if (s.type === 'uart') {
          functions.push(`UART${s.bus !== undefined ? s.bus : 0}_${s.signal}`);
        } else if (s.type === 'adc') {
          functions.push(`ADC_CH${(s as any).channel || ''}`);
        } else if (s.type === 'dac') {
          functions.push(`DAC_CH${(s as any).channel || ''}`);
        } else if (s.type === 'pwm') {
          functions.push(`PWM_CH${(s as any).channel || ''}`);
        } else if (s.type === 'gpio') {
          functions.push('GPIO');
        }
      });
      
      prompt += `${index + 1}. ${pin.id} (${pin.name}): ${functions.join(', ') || 'GPIO'}\n`;
    });

    prompt += `\n请根据用户需求，设计完整的硬件架构，包括：\n`;
    prompt += `1. 所有必要的电路模块（电源、通信接口、传感器、显示屏等）\n`;
    prompt += `2. 每个模块的电路原理说明\n`;
    prompt += `3. 关键元件的选型建议（电阻、电容、IC等）\n`;
    prompt += `4. GPIO引脚分配方案\n`;
    prompt += `5. 整体架构说明\n`;
    prompt += `6. Mermaid格式的架构图（使用graph TD格式）\n\n`;
    prompt += `请严格按照JSON格式返回，不要添加任何其他文本。`;

    return prompt;
  }

  /**
   * 解析LLM响应
   */
  private parseLLMResponse(
    content: string,
    chip: IChip
  ): HardwareDesignResult {
    try {
      // 尝试提取JSON
      const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/) || 
                       content.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        const jsonStr = jsonMatch[1] || jsonMatch[0];
        const parsed = JSON.parse(jsonStr);
        
        // 验证并转换引脚分配
        const pinAllocations: PinAllocation[] = (parsed.pinAllocations || []).map((a: any) => {
          const pin = chip.getPinById(a.pinId);
          if (!pin) {
            console.warn(`引脚 ${a.pinId} 不存在，跳过`);
            return null;
          }
          return {
            pinId: a.pinId,
            functionName: a.functionName || 'gpio',
            customName: a.customName,
            notes: a.notes,
          };
        }).filter((a: any) => a !== null);

        return {
          projectName: parsed.projectName || '未命名项目',
          projectDescription: parsed.projectDescription || '',
          modules: parsed.modules || [],
          pinAllocations,
          architectureExplanation: parsed.architectureExplanation || '',
          recommendations: parsed.recommendations,
          architectureDiagram: parsed.architectureDiagram,
        };
      }

      // 如果没有JSON，返回基本结构
      return {
        projectName: '未命名项目',
        projectDescription: content,
        modules: [],
        pinAllocations: [],
        architectureExplanation: content,
        recommendations: [],
      };
    } catch (error) {
      console.error('解析LLM响应失败:', error);
      return {
        projectName: '解析失败',
        projectDescription: content,
        modules: [],
        pinAllocations: [],
        architectureExplanation: content,
        recommendations: [],
      };
    }
  }
}

