/**
 * 通用冲突检测服务
 * 完全解耦，不依赖任何特定芯片的逻辑
 */

import {
  IChip,
  PinAllocation,
  DesignRuleViolation,
} from '../core/types';

/**
 * 冲突检测结果
 */
export interface ConflictDetectionResult {
  /** 所有冲突 */
  conflicts: DesignRuleViolation[];
  
  /** 按严重程度分组的冲突 */
  bySeverity: {
    critical: DesignRuleViolation[];
    high: DesignRuleViolation[];
    medium: DesignRuleViolation[];
    low: DesignRuleViolation[];
  };
  
  /** 统计信息 */
  stats: {
    total: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
}

/**
 * 通用冲突检测器
 */
export class ConflictDetector {
  /**
   * 检测所有冲突
   */
  detectAll(
    allocations: PinAllocation[],
    chip: IChip
  ): ConflictDetectionResult {
    const conflicts: DesignRuleViolation[] = [];

    // 1. 检测引脚冲突（同一引脚被分配多次）
    conflicts.push(...this.detectPinConflicts(allocations, chip));

    // 2. 检测功能冲突（功能组合不合理）
    conflicts.push(...this.detectFunctionConflicts(allocations));

    // 3. 检测电气冲突（电压、电流等）
    conflicts.push(...this.detectElectricalConflicts(allocations, chip));

    // 4. 检测芯片特定的设计规则
    const rulesChecker = chip.getDesignRulesChecker?.();
    if (rulesChecker) {
      conflicts.push(...rulesChecker.checkRules(allocations, chip));
    }

    // 按严重程度分组
    const bySeverity = {
      critical: conflicts.filter(c => c.severity === 'critical'),
      high: conflicts.filter(c => c.severity === 'high'),
      medium: conflicts.filter(c => c.severity === 'medium'),
      low: conflicts.filter(c => c.severity === 'low'),
    };

    return {
      conflicts,
      bySeverity,
      stats: {
        total: conflicts.length,
        critical: bySeverity.critical.length,
        high: bySeverity.high.length,
        medium: bySeverity.medium.length,
        low: bySeverity.low.length,
      },
    };
  }

  /**
   * 检测引脚冲突：同一引脚被分配多次
   */
  private detectPinConflicts(
    allocations: PinAllocation[],
    chip: IChip
  ): DesignRuleViolation[] {
    const conflicts: DesignRuleViolation[] = [];
    const pinUsage = new Map<string, PinAllocation[]>();

    // 统计每个引脚的使用次数
    allocations.forEach(allocation => {
      if (!pinUsage.has(allocation.pinId)) {
        pinUsage.set(allocation.pinId, []);
      }
      pinUsage.get(allocation.pinId)!.push(allocation);
    });

    // 检查重复分配
    pinUsage.forEach((allocations, pinId) => {
      if (allocations.length > 1) {
        const pin = chip.getPinById(pinId);
        conflicts.push({
          type: 'functional',
          severity: 'high',
          message: `引脚 ${pin?.name || pinId} 被分配了多个功能`,
          pinIds: [pinId],
          suggestion: '每个引脚只能分配一个功能，请选择合适的功能或使用其他引脚',
        });
      }
    });

    return conflicts;
  }

  /**
   * 检测功能冲突：功能组合不合理
   */
  private detectFunctionConflicts(
    allocations: PinAllocation[]
  ): DesignRuleViolation[] {
    const conflicts: DesignRuleViolation[] = [];

    // 按功能分组
    const functionGroups = new Map<string, PinAllocation[]>();
    allocations.forEach(allocation => {
      if (!functionGroups.has(allocation.functionName)) {
        functionGroups.set(allocation.functionName, []);
      }
      functionGroups.get(allocation.functionName)!.push(allocation);
    });

    // 检查 UART：需要 TX 和 RX 成对
    const uartAllocations = functionGroups.get('uart') || [];
    if (uartAllocations.length > 0 && uartAllocations.length % 2 !== 0) {
      conflicts.push({
        type: 'functional',
        severity: 'medium',
        message: 'UART 功能需要 TX 和 RX 成对使用',
        pinIds: uartAllocations.map(a => a.pinId),
        suggestion: 'UART 需要 TX 和 RX 两个引脚，请检查分配',
      });
    }

    // 检查 I2C：需要 SDA 和 SCL 成对
    const i2cAllocations = functionGroups.get('i2c') || [];
    if (i2cAllocations.length > 0 && i2cAllocations.length % 2 !== 0) {
      conflicts.push({
        type: 'functional',
        severity: 'medium',
        message: 'I2C 功能需要 SDA 和 SCL 成对使用',
        pinIds: i2cAllocations.map(a => a.pinId),
        suggestion: 'I2C 需要 SDA 和 SCL 两个引脚，请检查分配',
      });
    }

    // 检查 SPI：通常需要 MISO、MOSI、SCK 和 CS
    const spiAllocations = functionGroups.get('spi') || [];
    if (spiAllocations.length > 0 && spiAllocations.length < 3) {
      conflicts.push({
        type: 'functional',
        severity: 'low',
        message: 'SPI 功能通常需要 MISO、MOSI、SCK 和 CS 四个引脚',
        pinIds: spiAllocations.map(a => a.pinId),
        suggestion: '请检查 SPI 引脚分配是否完整',
      });
    }

    return conflicts;
  }

  /**
   * 检测电气冲突：电压、电流等
   */
  private detectElectricalConflicts(
    allocations: PinAllocation[],
    chip: IChip
  ): DesignRuleViolation[] {
    const conflicts: DesignRuleViolation[] = [];

    allocations.forEach(allocation => {
      const pin = chip.getPinById(allocation.pinId);
      if (!pin || !pin.constraints) return;

      const constraints = pin.constraints;

      // 检查电压范围
      if (constraints.voltageRange && allocation.functionName === 'vcc') {
        const { min, max } = constraints.voltageRange;
        if (min < 3.0 || max > 5.5) {
          conflicts.push({
            type: 'electrical',
            severity: 'high',
            message: `引脚 ${pin.name} 的电压范围 (${min}V - ${max}V) 可能不兼容`,
            pinIds: [pin.id],
            suggestion: '请检查电压兼容性',
          });
        }
      }

      // 检查电流限制
      if (constraints.maxCurrent && constraints.maxCurrent < 20) {
        conflicts.push({
          type: 'electrical',
          severity: 'medium',
          message: `引脚 ${pin.name} 的电流限制较低 (${constraints.maxCurrent}mA)`,
          pinIds: [pin.id],
          suggestion: '请检查电流需求是否超过引脚限制',
        });
      }
    });

    return conflicts;
  }
}

// 导出单例
export const conflictDetector = new ConflictDetector();

