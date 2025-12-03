/**
 * RP2040 芯片实现
 * Raspberry Pi Pico 2040
 */

import { BaseChip } from '../../core/base-chip';
import {
  ChipMetadata,
  PinDefinition,
  IDesignRulesChecker,
  DesignRuleViolation,
  PinAllocation,
  IChip,
  DeviceType,
} from '../../core/types';
import {
  gpio,
  adc,
  pwm,
  i2c,
  spi,
  uart,
  power,
} from '../../core/signals';

/**
 * RP2040 设计规则检查器
 */
class RP2040DesignRulesChecker implements IDesignRulesChecker {
  checkRules(
    allocations: PinAllocation[],
    chip: IChip
  ): DesignRuleViolation[] {
    const violations: DesignRuleViolation[] = [];

    allocations.forEach(allocation => {
      const pin = chip.getPinById(allocation.pinId);
      if (!pin) return;

      // RP2040 特定规则检查
      // 例如：检查 ADC 引脚是否在正确的范围内（GP26-GP28）
      if (allocation.functionName === 'adc') {
        const adcPins = [26, 27, 28, 29];
        if (pin.number && !adcPins.includes(pin.number)) {
          violations.push({
            type: 'functional',
            severity: 'medium',
            message: `RP2040 的 ADC 功能仅支持 GPIO 26-29`,
            pinIds: [pin.id],
            suggestion: '请使用 GPIO26-GPIO29 作为 ADC 引脚',
          });
        }
      }
    });

    return violations;
  }
}

/**
 * RP2040 芯片实现
 */
export class RP2040Chip extends BaseChip {
  constructor() {
    const metadata: ChipMetadata = {
      id: 'rp2040-chip',
      name: 'RP2040 Chip',
      deviceType: DeviceType.CHIP,
      family: 'rp2040',
      model: 'rp2040',
      description: 'RP2040 芯片，双核 ARM Cortex-M0+ 微控制器',
      specifications: {
        voltage: {
          min: 1.8,
          max: 3.3,
          nominal: 3.3,
        },
        current: {
          max: 300,
          perGpio: 12,
        },
        frequency: {
          max: 133,
        },
        interfaces: {
          i2c: 2,
          spi: 2,
          uart: 2,
          pwm: 16,
          adc: 4,
        },
      },
      features: [
        'Dual-core ARM Cortex-M0+',
        '30x GPIO',
        '4x 12-bit ADC',
        '16x PWM',
        '2x UART',
        '2x I2C',
        '2x SPI',
        'USB 1.1',
      ],
    };

    const pins: PinDefinition[] = createRP2040Pins();

    super(metadata, pins);
  }

  getDesignRulesChecker(): IDesignRulesChecker {
    return new RP2040DesignRulesChecker();
  }
}

/**
 * 创建 RP2040 芯片引脚定义
 * 参考 RP2040 数据手册
 * 注意：这是芯片引脚定义，不是开发板物理引脚
 */
function createRP2040Pins(): PinDefinition[] {
  const pins: PinDefinition[] = [];

  // GPIO 0-28（芯片有 30 个 GPIO，但 29 用于特殊功能）
  for (let i = 0; i <= 28; i++) {
    const signals: any[] = [gpio()];

    // UART0
    if (i === 0) signals.push(uart('TX', 0));
    if (i === 1) signals.push(uart('RX', 0));

    // I2C0
    if (i === 4) signals.push(i2c('SDA', 0));
    if (i === 5) signals.push(i2c('SCL', 0));

    // I2C1
    if (i === 6) signals.push(i2c('SDA', 1));
    if (i === 7) signals.push(i2c('SCL', 1));

    // UART1
    if (i === 8) signals.push(uart('TX', 1));
    if (i === 9) signals.push(uart('RX', 1));

    // SPI0（RP2040 使用 RX/TX/CSn 命名）
    if (i === 16) signals.push(spi('RX', 0));  // MISO
    if (i === 17) signals.push(spi('CSn', 0));  // CS
    if (i === 18) signals.push(spi('SCK', 0));  // SCK
    if (i === 19) signals.push(spi('TX', 0));   // MOSI

    // SPI1
    if (i === 10) signals.push(spi('RX', 1));   // MISO
    if (i === 11) signals.push(spi('CSn', 1));   // CS
    if (i === 12) signals.push(spi('SCK', 1));  // SCK
    if (i === 13) signals.push(spi('TX', 1));    // MOSI

    // PWM (所有 GPIO 都支持 PWM)
    signals.push(pwm());

    // ADC (GPIO 26-29)
    if (i >= 26 && i <= 29) {
      signals.push(adc(i - 26));
    }

    pins.push({
      id: `gpio${i}`,
      name: `GP${i}`,
      number: i,
      signals,
      description: `GPIO ${i}`,
    });
  }

  // GPIO 29 - VSYS Sense（特殊功能）
  pins.push({
    id: 'gpio29',
    name: 'GP29',
    number: 29,
    signals: [gpio(), adc(3)],
    description: 'GPIO 29，ADC A3，VSYS Sense',
  });

  // 电源引脚
  pins.push({
    id: 'vcc',
    name: 'VCC',
    number: -1,
    signals: [power('VCC', 3.3)],
    description: '3.3V 电源',
    constraints: {
      voltageRange: {
        min: 1.8,
        max: 3.3,
        nominal: 3.3,
      },
    },
  });

  pins.push({
    id: 'gnd',
    name: 'GND',
    number: -2,
    signals: [power('GND')],
    description: '电源地',
  });

  pins.push({
    id: 'vsys',
    name: 'VSYS',
    number: -3,
    signals: [power('VCC', 5.0)],
    description: '系统电源输入（1.8V-5.5V）',
  });

  // RUN 引脚
  pins.push({
    id: 'run',
    name: 'RUN',
    number: -4,
    signals: [gpio()],
    description: '复位引脚',
  });

  return pins;
}

