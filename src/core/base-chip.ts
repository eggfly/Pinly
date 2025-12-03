/**
 * 芯片基类
 * 提供通用的芯片实现基础功能
 */

import {
  IChip,
  ChipMetadata,
  PinDefinition,
  PinSignalInfo,
  IDesignRulesChecker,
} from './types';

/**
 * 抽象芯片基类
 * 提供默认实现，子类可以覆盖特定方法
 */
export abstract class BaseChip implements IChip {
  protected metadata: ChipMetadata;
  protected pins: PinDefinition[];

  constructor(metadata: ChipMetadata, pins: PinDefinition[]) {
    this.metadata = metadata;
    this.pins = pins;
  }

  getMetadata(): ChipMetadata {
    return this.metadata;
  }

  getPins(): PinDefinition[] {
    return this.pins;
  }

  getPinById(pinId: string): PinDefinition | undefined {
    return this.pins.find(pin => pin.id === pinId);
  }

  getPinByNumber(number: number): PinDefinition | undefined {
    return this.pins.find(pin => pin.number === number);
  }

  getPinsBySignal(signalType: PinSignalInfo['type']): PinDefinition[] {
    return this.pins.filter(pin =>
      pin.signals.some(signal => signal.type === signalType)
    );
  }

  getPinsByFunction(functionName: string): PinDefinition[] {
    // 默认实现：查找信号类型匹配的引脚
    // 子类可以覆盖此方法以实现更精确的匹配
    return this.pins.filter(pin =>
      pin.signals.some(signal => {
        if (functionName === 'gpio' && signal.type === 'gpio') return true;
        if (functionName === 'adc' && signal.type === 'adc') return true;
        if (functionName === 'dac' && signal.type === 'dac') return true;
        if (functionName === 'pwm' && signal.type === 'pwm') return true;
        if (functionName === 'i2c' && signal.type === 'i2c') return true;
        if (functionName === 'spi' && signal.type === 'spi') return true;
        if (functionName === 'uart' && signal.type === 'uart') return true;
        if (functionName === 'touch' && signal.type === 'touch') return true;
        return false;
      })
    );
  }

  validatePinAllocation(pinId: string, functionName: string): {
    valid: boolean;
    reason?: string;
  } {
    const pin = this.getPinById(pinId);
    if (!pin) {
      return {
        valid: false,
        reason: `引脚 ${pinId} 不存在`,
      };
    }

    // 检查引脚是否支持该功能
    const supportsFunction = this.getPinsByFunction(functionName).some(
      p => p.id === pinId
    );

    if (!supportsFunction) {
      return {
        valid: false,
        reason: `引脚 ${pin.name} 不支持功能 ${functionName}`,
      };
    }

    // 检查约束
    if (pin.constraints) {
      // 检查输入/输出限制
      if (pin.constraints.inputOnly && functionName !== 'adc' && functionName !== 'gpio') {
        return {
          valid: false,
          reason: `引脚 ${pin.name} 仅支持输入功能`,
        };
      }

      if (pin.constraints.outputOnly && functionName === 'adc') {
        return {
          valid: false,
          reason: `引脚 ${pin.name} 仅支持输出功能`,
        };
      }

      // 检查 Flash 连接
      if (pin.constraints.connectedToFlash) {
        return {
          valid: false,
          reason: `引脚 ${pin.name} 连接到 Flash，不应使用`,
        };
      }
    }

    return { valid: true };
  }

  /**
   * 子类可以覆盖此方法以提供芯片特定的设计规则检查器
   */
  getDesignRulesChecker(): IDesignRulesChecker | undefined {
    return undefined;
  }
}

