/**
 * Raspberry Pi Pico 开发板实现
 * 参考 Raspberry Pi Pico GPIO Pinout HTML 文档
 * 开发板有 40 个物理引脚（Pin 1-40），按开发板物理位置排列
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
  power,
} from '../../core/signals';
import { RP2040Chip } from './rp2040-chip';

/**
 * RP2040 Pico Board 设计规则检查器
 */
class RP2040PicoBoardRulesChecker implements IDesignRulesChecker {
  checkRules(
    allocations: PinAllocation[],
    chip: IChip
  ): DesignRuleViolation[] {
    const violations: DesignRuleViolation[] = [];

    allocations.forEach(allocation => {
      const pin = chip.getPinById(allocation.pinId);
      if (!pin) return;

      // RP2040 Pico 特定规则
      // 检查 ADC 引脚范围（GP26-GP28）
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
 * Raspberry Pi Pico 开发板实现
 * 引脚按照开发板物理引脚顺序排列（Pin 1-40）
 */
export class RP2040PicoBoard extends BaseChip {
  constructor() {
    // 获取对应的芯片实例以复用引脚定义
    const chipInstance = new RP2040Chip();

    const metadata: ChipMetadata = {
      id: 'rp2040-pico',
      name: 'Raspberry Pi Pico',
      deviceType: DeviceType.BOARD,
      family: 'rp2040',
      model: 'rp2040',
      chipId: 'rp2040-chip',
      boardModel: 'pico',
      description: 'Raspberry Pi Pico 开发板，40 个物理引脚',
      imageUrl: 'https://pico.pinout.xyz/raspberry-pi-pico.svg',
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
        '40 个物理引脚',
        '30x GPIO',
        '4x 12-bit ADC',
        '16x PWM',
        '2x UART',
        '2x I2C',
        '2x SPI',
        'USB 1.1',
      ],
    };

    const pins: PinDefinition[] = createRP2040PicoPins(chipInstance);

    super(metadata, pins);
  }

  getDesignRulesChecker(): IDesignRulesChecker {
    return new RP2040PicoBoardRulesChecker();
  }
}

/**
 * 创建 Raspberry Pi Pico 开发板引脚定义
 * 引脚按照开发板物理引脚顺序排列
 * 参考：https://pico.pinout.xyz/
 */
function createRP2040PicoPins(chip: IChip): PinDefinition[] {
  const pins: PinDefinition[] = [];
  
  // 从芯片实例获取引脚定义
  const chipPins = chip.getPins();
  const pinMap = new Map(chipPins.map(p => [p.number, p]));

  // 左侧引脚（Pin 1-20，从上到下）
  // 根据 HTML 文档中的表格
  const leftPins = [
    { physical: 1, gpio: 0, name: 'GP0' },    // SPI0 RX, I2C0 SDA, UART0 TX, PWM0 A
    { physical: 2, gpio: 1, name: 'GP1' },    // SPI0 CSn, I2C0 SCL, UART0 RX, PWM0 B
    { physical: 3, type: 'ground', name: 'GND' },
    { physical: 4, gpio: 2, name: 'GP2' },    // SPI0 SCK, I2C1 SDA, UART0 CTS, PWM1 A
    { physical: 5, gpio: 3, name: 'GP3' },    // SPI0 TX, I2C1 SCL, UART0 RTS, PWM1 B
    { physical: 6, gpio: 4, name: 'GP4' },    // SPI0 RX, I2C0 SDA, UART1 TX, PWM2 A
    { physical: 7, gpio: 5, name: 'GP5' },    // SPI0 CSn, I2C0 SCL, UART1 RX, PWM2 B
    { physical: 8, type: 'ground', name: 'GND' },
    { physical: 9, gpio: 6, name: 'GP6' },    // SPI0 SCK, I2C1 SDA, UART1 CTS, PWM3 A
    { physical: 10, gpio: 7, name: 'GP7' },   // SPI0 TX, I2C1 SCL, UART1 RTS, PWM3 B
    { physical: 11, gpio: 8, name: 'GP8' },   // SPI1 RX, I2C0 SDA, UART1 TX, PWM4 A
    { physical: 12, gpio: 9, name: 'GP9' },   // SPI1 CSn, I2C0 SCL, UART1 RX, PWM4 B
    { physical: 13, type: 'ground', name: 'GND' },
    { physical: 14, gpio: 10, name: 'GP10' }, // SPI1 SCK, I2C1 SDA, UART1 CTS, PWM5 A
    { physical: 15, gpio: 11, name: 'GP11' }, // SPI1 TX, I2C1 SCL, UART1 RTS, PWM5 B
    { physical: 16, gpio: 12, name: 'GP12' }, // SPI1 RX, I2C0 SDA, UART0 TX, PWM6 A
    { physical: 17, gpio: 13, name: 'GP13' }, // SPI1 CSn, I2C0 SCL, UART0 RX, PWM6 B
    { physical: 18, type: 'ground', name: 'GND' },
    { physical: 19, gpio: 14, name: 'GP14' }, // SPI1 SCK, I2C1 SDA, UART0 CTS, PWM7 A
    { physical: 20, gpio: 15, name: 'GP15' }, // SPI1 TX, I2C1 SCL, UART0 RTS, PWM7 B
  ];

  // 右侧引脚（Pin 21-40，从上到下）
  const rightPins = [
    { physical: 21, gpio: 16, name: 'GP16' }, // SPI0 RX, I2C0 SDA, UART0 TX, PWM0 A
    { physical: 22, gpio: 17, name: 'GP17' }, // SPI0 CSn, I2C0 SCL, UART0 RX, PWM0 B
    { physical: 23, type: 'ground', name: 'GND' },
    { physical: 24, gpio: 18, name: 'GP18' }, // SPI0 SCK, I2C1 SDA, UART0 CTS, PWM1 A
    { physical: 25, gpio: 19, name: 'GP19' }, // SPI0 TX, I2C1 SCL, UART0 RTS, PWM1 B
    { physical: 26, gpio: 20, name: 'GP20' }, // SPI0 RX, I2C0 SDA, UART1 TX, PWM2 A
    { physical: 27, gpio: 21, name: 'GP21' }, // SPI0 CSn, I2C0 SCL, UART1 RX, PWM2 B
    { physical: 28, type: 'ground', name: 'GND' },
    { physical: 29, gpio: 22, name: 'GP22' },  // SPI0 SCK (advanced), I2C1 SDA (advanced), UART1 CTS, PWM3 A
    { physical: 30, type: 'run', name: 'RUN' },
    { physical: 31, gpio: 26, name: 'GP26', adc: 0 }, // ADC A0, SPI1 SCK, I2C1 SDA, UART1 CTS, PWM5 A
    { physical: 32, gpio: 27, name: 'GP27', adc: 1 }, // ADC A1, SPI1 TX, I2C1 SCL, UART1 RTS, PWM5 B
    { physical: 33, type: 'adc_gnd', name: 'ADC GND' },
    { physical: 34, gpio: 28, name: 'GP28', adc: 2 }, // ADC A2, SPI1 RX, I2C0 SDA (advanced), UART0 TX (advanced), PWM6 A
    { physical: 35, type: 'adc_vref', name: 'ADC VRef' },
    { physical: 36, type: '3v3_out', name: '3V3 Out' },
    { physical: 37, type: '3v3_en', name: '3V3 En' },
    { physical: 38, type: 'ground', name: 'GND' },
    { physical: 39, type: 'vsys', name: 'VSYS' },
    { physical: 40, type: 'vbus', name: 'VBUS' },
  ];

  // 创建左侧引脚
  leftPins.forEach(({ physical, gpio: gpioNum, name, type }) => {
    if (type === 'ground') {
      pins.push({
        id: `board-pin-${physical}`,
        name: 'GND',
        number: -physical,
        signals: [power('GND')],
        description: '电源地',
        position: {
          side: 'left',
          index: physical,
          physicalPinNumber: physical,
        },
      });
    } else if (gpioNum !== undefined) {
      const chipPin = pinMap.get(gpioNum);
      if (chipPin) {
        pins.push({
          ...chipPin,
          id: `board-pin-${physical}`,
          name: name,
          position: {
            side: 'left',
            index: physical,
            physicalPinNumber: physical,
          },
        });
      }
    }
  });

  // 创建右侧引脚
  rightPins.forEach(({ physical, gpio: gpioNum, name, type }) => {
    if (type === 'ground') {
      pins.push({
        id: `board-pin-${physical}`,
        name: 'GND',
        number: -physical,
        signals: [power('GND')],
        description: '电源地',
        position: {
          side: 'right',
          index: physical - 20,
          physicalPinNumber: physical,
        },
      });
    } else if (type === 'run') {
      pins.push({
        id: `board-pin-${physical}`,
        name: 'RUN',
        number: -physical,
        signals: [gpio()],
        description: '复位引脚',
        position: {
          side: 'right',
          index: physical - 20,
          physicalPinNumber: physical,
        },
      });
    } else if (type === 'adc_gnd') {
      pins.push({
        id: `board-pin-${physical}`,
        name: 'ADC GND',
        number: -physical,
        signals: [power('GND')],
        description: 'ADC 参考地',
        position: {
          side: 'right',
          index: physical - 20,
          physicalPinNumber: physical,
        },
      });
    } else if (type === 'adc_vref') {
      pins.push({
        id: `board-pin-${physical}`,
        name: 'ADC VRef',
        number: -physical,
        signals: [power('VCC', 3.3)],
        description: 'ADC 参考电压',
        position: {
          side: 'right',
          index: physical - 20,
          physicalPinNumber: physical,
        },
      });
    } else if (type === '3v3_out') {
      pins.push({
        id: `board-pin-${physical}`,
        name: '3V3 Out',
        number: -physical,
        signals: [power('VCC', 3.3)],
        description: '3.3V 电源输出',
        position: {
          side: 'right',
          index: physical - 20,
          physicalPinNumber: physical,
        },
        constraints: {
          voltageRange: {
            min: 1.8,
            max: 3.3,
            nominal: 3.3,
          },
        },
      });
    } else if (type === '3v3_en') {
      pins.push({
        id: `board-pin-${physical}`,
        name: '3V3 En',
        number: -physical,
        signals: [gpio()],
        description: '3.3V 稳压器使能',
        position: {
          side: 'right',
          index: physical - 20,
          physicalPinNumber: physical,
        },
      });
    } else if (type === 'vsys') {
      pins.push({
        id: `board-pin-${physical}`,
        name: 'VSYS',
        number: -physical,
        signals: [power('VCC', 5.0)],
        description: '系统电源输入（1.8V-5.5V）',
        position: {
          side: 'right',
          index: physical - 20,
          physicalPinNumber: physical,
        },
      });
    } else if (type === 'vbus') {
      pins.push({
        id: `board-pin-${physical}`,
        name: 'VBUS',
        number: -physical,
        signals: [power('VCC', 5.0)],
        description: 'USB 输入电压（5V）',
        position: {
          side: 'right',
          index: physical - 20,
          physicalPinNumber: physical,
        },
      });
    } else if (gpioNum !== undefined) {
      const chipPin = pinMap.get(gpioNum);
      if (chipPin) {
        pins.push({
          ...chipPin,
          id: `board-pin-${physical}`,
          name: name,
          position: {
            side: 'right',
            index: physical - 20,
            physicalPinNumber: physical,
          },
        });
      }
    }
  });

  return pins;
}

