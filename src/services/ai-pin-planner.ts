/**
 * AI引脚规划服务
 * 使用LLM进行智能引脚规划和冲突检测
 */

import { IChip, PinAllocation } from '../core/types';
import { LLMFactory } from './llm/llm-factory';
import { ILLMService, LLMMessage } from './llm/types';
import { conflictDetector, ConflictDetectionResult } from './conflict-detector';

/**
 * 引脚规划请求
 */
export interface PinPlanningRequest {
  /** 芯片实例 */
  chip: IChip;
  /** 当前已有的引脚分配 */
  currentAllocations: PinAllocation[];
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
 * AI引脚规划结果
 */
export interface PinPlanningResult {
  /** 建议的引脚分配 */
  suggestedAllocations: PinAllocation[];
  /** 规划说明 */
  explanation: string;
  /** 检测到的冲突 */
  conflicts: ConflictDetectionResult;
  /** 优化建议 */
  recommendations?: string[];
}

/**
 * AI引脚规划器
 */
export class AIPinPlanner {
  private llmService: ILLMService;

  constructor(llmService?: ILLMService) {
    this.llmService = llmService || LLMFactory.createDefault();
  }

  /**
   * 规划引脚分配
   */
  async planPins(request: PinPlanningRequest): Promise<PinPlanningResult> {
    console.log('[AIPinPlanner] ========== 开始引脚规划 ==========');
    console.log('[AIPinPlanner] 时间:', new Date().toISOString());
    
    const { chip, currentAllocations, requirements, constraints } = request;

    const chipMetadata = chip.getMetadata();
    console.log('[AIPinPlanner] 芯片信息:', {
      id: chipMetadata.id,
      name: chipMetadata.name,
      model: chipMetadata.model,
      family: chipMetadata.family,
    });

    console.log('[AIPinPlanner] 用户需求:', requirements);
    console.log('[AIPinPlanner] 当前分配数:', currentAllocations.length);
    if (currentAllocations.length > 0) {
      console.log('[AIPinPlanner] 当前分配详情:', currentAllocations.map(a => ({
        pinId: a.pinId,
        functionName: a.functionName,
      })));
    }
    console.log('[AIPinPlanner] 约束条件:', constraints || '无');

    // 构建系统提示词
    const systemPrompt = this.buildSystemPrompt(chip);
    console.log('[AIPinPlanner] 系统提示词长度:', systemPrompt.length);
    console.log('[AIPinPlanner] 系统提示词预览:', systemPrompt.substring(0, 200) + '...');
    
    // 构建用户提示词
    const userPrompt = this.buildUserPrompt(
      chip,
      currentAllocations,
      requirements,
      constraints
    );
    console.log('[AIPinPlanner] 用户提示词长度:', userPrompt.length);
    console.log('[AIPinPlanner] 用户提示词预览:', userPrompt.substring(0, 200) + '...');

    const messages: LLMMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ];

    const totalPromptLength = systemPrompt.length + userPrompt.length;
    console.log('[AIPinPlanner] 总提示词长度:', totalPromptLength, '字符');
    console.log('[AIPinPlanner] 预估Token数 (约):', Math.ceil(totalPromptLength / 4));

    try {
      console.log('[AIPinPlanner] 准备调用LLM服务...');
      const llmConfig = {
        temperature: 0.3, // 降低温度以获得更确定性的结果
        maxTokens: 3000,
      };
      console.log('[AIPinPlanner] LLM配置:', llmConfig);

      const startTime = Date.now();
      // 调用LLM
      const response = await this.llmService.chat(messages, llmConfig);
      const llmDuration = Date.now() - startTime;
      console.log('[AIPinPlanner] LLM调用耗时:', `${llmDuration}ms`);

      if (response.error) {
        console.error('[AIPinPlanner] ❌ LLM返回错误:', response.error);
        throw new Error(response.error);
      }

      console.log('[AIPinPlanner] ✅ LLM响应成功');
      console.log('[AIPinPlanner] 响应内容长度:', response.content.length);
      console.log('[AIPinPlanner] 响应内容预览:', response.content.substring(0, 300) + '...');
      
      if (response.usage) {
        console.log('[AIPinPlanner] Token使用:', {
          promptTokens: response.usage.promptTokens,
          completionTokens: response.usage.completionTokens,
          totalTokens: response.usage.totalTokens,
        });
      }

      // 解析LLM响应
      console.log('[AIPinPlanner] 开始解析LLM响应...');
      const parsed = this.parseLLMResponse(response.content, chip);
      console.log('[AIPinPlanner] 解析结果:', {
        allocationsCount: parsed.allocations.length,
        hasExplanation: !!parsed.explanation,
        recommendationsCount: parsed.recommendations?.length || 0,
      });
      
      if (parsed.allocations.length > 0) {
        console.log('[AIPinPlanner] 建议的分配:', parsed.allocations.map(a => ({
          pinId: a.pinId,
          functionName: a.functionName,
          customName: a.customName,
        })));
      }
      
      // 检测冲突
      console.log('[AIPinPlanner] 开始冲突检测...');
      const conflicts = conflictDetector.detectAll(
        parsed.allocations,
        chip
      );
      console.log('[AIPinPlanner] 冲突检测结果:', {
        totalConflicts: conflicts.stats.total,
        critical: conflicts.stats.critical,
        high: conflicts.stats.high,
        medium: conflicts.stats.medium,
        low: conflicts.stats.low,
      });

      const result = {
        suggestedAllocations: parsed.allocations,
        explanation: parsed.explanation,
        conflicts,
        recommendations: parsed.recommendations,
      };

      console.log('[AIPinPlanner] ========== 引脚规划完成 ==========');
      return result;
    } catch (error) {
      console.error('[AIPinPlanner] ❌ 引脚规划失败');
      console.error('[AIPinPlanner] 错误详情:', error);
      console.log('[AIPinPlanner] ========== 引脚规划失败 ==========');
      throw new Error(`AI引脚规划失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }

  /**
   * 分析冲突并提供解决建议
   */
  async analyzeConflicts(
    chip: IChip,
    allocations: PinAllocation[],
    conflicts: ConflictDetectionResult
  ): Promise<{
    analysis: string;
    suggestions: string[];
  }> {
    const systemPrompt = `你是一个嵌入式系统专家，擅长分析引脚分配冲突并提供解决方案。`;

    const userPrompt = `请分析以下引脚分配冲突，并提供详细的解决方案：

芯片: ${chip.getMetadata().name}
当前分配:
${allocations.map(a => `- ${a.pinId}: ${a.functionName}${a.customName ? ` (${a.customName})` : ''}`).join('\n')}

检测到的冲突:
${conflicts.conflicts.map(c => `- [${c.severity}] ${c.message}: ${c.pinIds.join(', ')}`).join('\n')}

请提供：
1. 冲突原因分析
2. 具体的解决建议（针对每个冲突）
3. 优化建议（如何避免类似问题）`;

    const messages: LLMMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ];

    try {
      const response = await this.llmService.chat(messages);
      
      if (response.error) {
        throw new Error(response.error);
      }

      // 简单解析（可以改进为更结构化的解析）
      const lines = response.content.split('\n').filter(l => l.trim());
      const suggestions: string[] = [];
      let analysis = '';

      let inSuggestions = false;
      for (const line of lines) {
        if (line.match(/^\d+\./)) {
          inSuggestions = true;
          suggestions.push(line);
        } else if (!inSuggestions) {
          analysis += line + '\n';
        }
      }

      return {
        analysis: analysis || response.content,
        suggestions: suggestions.length > 0 ? suggestions : [response.content],
      };
    } catch (error) {
      throw new Error(`冲突分析失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }

  /**
   * 构建系统提示词
   */
  private buildSystemPrompt(chip: IChip): string {
    const metadata = chip.getMetadata();
    const pins = chip.getPins();

    return `你是一个专业的嵌入式系统引脚规划专家。你的任务是帮助用户为微控制器规划引脚分配。

当前芯片信息:
- 型号: ${metadata.name} (${metadata.model})
- 系列: ${metadata.family}
- 描述: ${metadata.description || '无'}

芯片规格:
${metadata.specifications ? JSON.stringify(metadata.specifications, null, 2) : '无'}

可用引脚总数: ${pins.length}

重要规则:
1. 每个引脚只能分配一个功能
2. 必须考虑引脚的电气特性（电压、电流限制）
3. 必须避免使用Strapping引脚（启动配置引脚）
4. 必须避免使用连接到Flash/PSRAM的引脚
5. 通信协议需要成对使用（如I2C需要SDA和SCL，UART需要TX和RX）
6. 优先使用支持所需功能的专用引脚
7. 考虑引脚的物理位置，便于PCB布线

请以JSON格式返回结果，格式如下:
{
  "allocations": [
    {
      "pinId": "引脚ID",
      "functionName": "功能名称",
      "customName": "自定义名称（可选）",
      "notes": "备注（可选）"
    }
  ],
  "explanation": "规划说明",
  "recommendations": ["建议1", "建议2"]
}`;
  }

  /**
   * 构建用户提示词
   */
  private buildUserPrompt(
    chip: IChip,
    currentAllocations: PinAllocation[],
    requirements: string,
    constraints?: PinPlanningRequest['constraints']
  ): string {
    const pins = chip.getPins();
    const availablePins = pins.filter(p => 
      !currentAllocations.some(a => a.pinId === p.id) &&
      !p.constraints?.connectedToFlash &&
      !p.constraints?.isStrappingPin
    );

    let prompt = `用户需求: ${requirements}\n\n`;

    if (currentAllocations.length > 0) {
      prompt += `当前已有的引脚分配:\n`;
      currentAllocations.forEach(a => {
        const pin = chip.getPinById(a.pinId);
        prompt += `- ${a.pinId} (${pin?.name || '未知'}): ${a.functionName}${a.customName ? ` (${a.customName})` : ''}\n`;
      });
      prompt += '\n';
    }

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

    prompt += `\n所有可用引脚详细信息（共${availablePins.length}个）:\n`;
    prompt += `请仔细查看每个引脚的功能和约束，选择最合适的引脚进行分配。\n\n`;
    
    availablePins.forEach((pin, index) => {
      // 构建引脚功能列表
      const functions: string[] = [];
      
      pin.signals.forEach(s => {
        if (s.type === 'i2c') {
          functions.push(`I2C${s.bus !== undefined ? s.bus : 0}_${s.signal}`);
        } else if (s.type === 'spi') {
          functions.push(`SPI${s.bus !== undefined ? s.bus : 0}_${s.signal}`);
        } else if (s.type === 'uart') {
          functions.push(`UART${s.bus !== undefined ? s.bus : 0}_${s.signal}`);
        } else if (s.type === 'adc') {
          const unit = (s as any).unit || '';
          const channel = (s as any).channel || '';
          functions.push(`ADC${unit ? unit + '_' : ''}CH${channel}`);
        } else if (s.type === 'dac') {
          const channel = (s as any).channel || '';
          functions.push(`DAC_CH${channel}`);
        } else if (s.type === 'pwm') {
          const channel = (s as any).channel || '';
          functions.push(`PWM_CH${channel}`);
        } else if (s.type === 'touch') {
          const channel = (s as any).channel || '';
          functions.push(`TOUCH_CH${channel}`);
        } else if (s.type === 'gpio') {
          functions.push('GPIO');
        }
      });
      
      const functionsStr = functions.length > 0 ? functions.join(', ') : 'GPIO';
      
      prompt += `${index + 1}. 引脚ID: ${pin.id}\n`;
      prompt += `   名称: ${pin.name}\n`;
      prompt += `   GPIO编号: ${pin.number !== undefined ? pin.number : 'N/A'}\n`;
      prompt += `   支持功能: ${functionsStr}\n`;
      
      if (pin.description) {
        prompt += `   描述: ${pin.description}\n`;
      }
      
      // 约束信息
      if (pin.constraints) {
        const constraints: string[] = [];
        if (pin.constraints.isStrappingPin) {
          constraints.push(`⚠️ Strapping引脚（启动配置，需谨慎使用）`);
        }
        if (pin.constraints.connectedToFlash) {
          constraints.push(`⚠️ 连接到Flash/PSRAM（不应使用）`);
        }
        if (pin.constraints.maxCurrent) {
          constraints.push(`最大电流: ${pin.constraints.maxCurrent}mA`);
        }
        if (pin.constraints.voltageRange) {
          constraints.push(`电压范围: ${pin.constraints.voltageRange.min}-${pin.constraints.voltageRange.max}V`);
        }
        if (pin.constraints.inputOnly) {
          constraints.push(`仅输入`);
        }
        if (pin.constraints.outputOnly) {
          constraints.push(`仅输出`);
        }
        if (constraints.length > 0) {
          prompt += `   约束: ${constraints.join(', ')}\n`;
        }
      }
      
      prompt += '\n';
    });

    prompt += `\n请根据用户需求，为每个需要的功能选择合适的引脚。要求：\n`;
    prompt += `1. 必须使用上面列出的引脚ID（如 gpio21, board-pin-1 等）\n`;
    prompt += `2. 每个引脚只能分配一个功能\n`;
    prompt += `3. 优先使用支持该功能的专用引脚（如I2C功能优先使用I2C专用引脚）\n`;
    prompt += `4. 避免使用Strapping引脚和Flash/PSRAM引脚\n`;
    prompt += `5. 考虑电气特性兼容性（电压、电流）\n`;
    prompt += `6. 通信协议需要成对使用（I2C需要SDA和SCL，UART需要TX和RX，SPI需要SCK/MOSI/MISO/CS）\n`;
    prompt += `7. 提供清晰的规划说明，解释为什么选择这些引脚\n\n`;
    prompt += `请严格按照以下JSON格式返回，不要添加任何其他文本：\n`;
    prompt += `{\n`;
    prompt += `  "allocations": [\n`;
    prompt += `    {"pinId": "gpio21", "functionName": "i2c", "customName": "I2C_SDA", "notes": "用于连接I2C传感器"},\n`;
    prompt += `    {"pinId": "gpio22", "functionName": "i2c", "customName": "I2C_SCL", "notes": "I2C时钟线"}\n`;
    prompt += `  ],\n`;
    prompt += `  "explanation": "详细说明为什么选择这些引脚...",\n`;
    prompt += `  "recommendations": ["建议1", "建议2"]\n`;
    prompt += `}\n`;

    return prompt;
  }

  /**
   * 解析LLM响应
   */
  private parseLLMResponse(
    content: string,
    chip: IChip
  ): {
    allocations: PinAllocation[];
    explanation: string;
    recommendations?: string[];
  } {
    try {
      // 尝试提取JSON
      const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/) || 
                       content.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        const jsonStr = jsonMatch[1] || jsonMatch[0];
        const parsed = JSON.parse(jsonStr);
        
        const allocations: PinAllocation[] = (parsed.allocations || []).map((a: any) => {
          // 验证引脚是否存在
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
          allocations,
          explanation: parsed.explanation || 'AI生成的引脚规划',
          recommendations: parsed.recommendations,
        };
      }

      // 如果没有JSON，尝试从文本中提取
      // 这是一个简化的解析，可以改进
      return {
        allocations: [],
        explanation: content,
        recommendations: [],
      };
    } catch (error) {
      console.error('解析LLM响应失败:', error);
      return {
        allocations: [],
        explanation: content,
        recommendations: [],
      };
    }
  }
}

// 导出单例
export const aiPinPlanner = new AIPinPlanner();


