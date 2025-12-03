/**
 * ESP32-DevKitC 开发板实现
 * 参考 ESP32 DevKitC 开发板引脚定义
 * 开发板引脚排列（物理引脚顺序）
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
import { ESP32Chip } from './esp32-chip';

/**
 * ESP32-DevKitC Board 设计规则检查器
 */
class ESP32DevKitCBoardRulesChecker implements IDesignRulesChecker {
  checkRules(
    allocations: PinAllocation[],
    chip: IChip
  ): DesignRuleViolation[] {
    const violations: DesignRuleViolation[] = [];

    allocations.forEach(allocation => {
      const pin = chip.getPinById(allocation.pinId);
      if (!pin) return;

      // 检查 Strapping Pins
      if (pin.constraints?.isStrappingPin) {
        violations.push({
          type: 'strapping',
          severity: 'high',
          message: `引脚 ${pin.name} 是 Strapping Pin，应避免在项目中使用`,
          pinIds: [pin.id],
          suggestion: pin.constraints.strappingFunction || '请参考 ESP32 启动模式文档',
        });
      }
    });

    return violations;
  }
}

/**
 * ESP32-DevKitC 开发板实现
 * 引脚按照开发板物理引脚顺序排列
 */
export class ESP32DevKitCBoard extends BaseChip {
  constructor() {
    // 获取对应的芯片实例以复用引脚定义
    const chipInstance = new ESP32Chip();

    const metadata: ChipMetadata = {
      id: 'esp32-devkitc',
      name: 'ESP32-DevKitC',
      deviceType: DeviceType.BOARD,
      family: 'esp32',
      model: 'esp32-wroom-32',
      chipId: 'esp32-chip',
      boardModel: 'devkitc',
      description: 'ESP32-DevKitC 开发板，最流行的 ESP32 开发板之一',
      specifications: {
        voltage: {
          min: 2.2,
          max: 3.6,
          nominal: 3.3,
        },
        current: {
          max: 500,
          perGpio: 40,
        },
        frequency: {
          max: 240,
        },
        interfaces: {
          i2c: 2,
          spi: 3,
          uart: 3,
          pwm: 16,
          adc: 18,
          dac: 2,
        },
      },
      features: [
        'WiFi',
        'Bluetooth',
        '18x 12-bit ADC',
        '2x 8-bit DAC',
        '16x PWM',
        '10x Touch',
        '3x UART',
        '2x I2C',
        '3x SPI',
      ],
    };

    // 开发板引脚排列（根据 DevKitC 物理引脚顺序）
    const pins: PinDefinition[] = createESP32DevKitCPins(chipInstance);

    super(metadata, pins);
  }

  getDesignRulesChecker(): IDesignRulesChecker {
    return new ESP32DevKitCBoardRulesChecker();
  }
}

/**
 * 创建 ESP32-DevKitC 开发板引脚定义
 * 引脚按照开发板物理引脚顺序排列
 * 注意：这是开发板的物理引脚顺序，与芯片封装顺序不同
 */
function createESP32DevKitCPins(chip: IChip): PinDefinition[] {
  const pins: PinDefinition[] = [];
  
  // 从芯片实例获取引脚定义
  const chipPins = chip.getPins();
  const pinMap = new Map(chipPins.map(p => [p.number, p]));

  // ESP32-DevKitC 开发板引脚排列
  // 左侧引脚（从上到下，物理引脚 1-19）
  const leftPins = [
    { physical: 1, gpio: 3, name: 'GPIO3' },
    { physical: 2, gpio: 1, name: 'GPIO1' },
    { physical: 3, gpio: 0, name: 'GPIO0' },  // Strapping Pin
    { physical: 4, gpio: 2, name: 'GPIO2' },
    { physical: 5, gpio: 4, name: 'GPIO4' },
    { physical: 6, gpio: 5, name: 'GPIO5' },
    { physical: 7, gpio: 18, name: 'GPIO18' },
    { physical: 8, gpio: 19, name: 'GPIO19' },
    { physical: 9, gpio: 21, name: 'GPIO21' },
    { physical: 10, gpio: 22, name: 'GPIO22' },
    { physical: 11, gpio: 23, name: 'GPIO23' },
    { physical: 12, gpio: 25, name: 'GPIO25' },
    { physical: 13, gpio: 26, name: 'GPIO26' },
    { physical: 14, gpio: 27, name: 'GPIO27' },
    { physical: 15, gpio: 32, name: 'GPIO32' },
    { physical: 16, gpio: 33, name: 'GPIO33' },
    { physical: 17, gpio: 12, name: 'GPIO12' },
    { physical: 18, gpio: 13, name: 'GPIO13' },
    { physical: 19, gpio: 14, name: 'GPIO14' },
  ];

  // 右侧引脚（从上到下，物理引脚 20-38）
  const rightPins = [
    { physical: 20, gpio: 15, name: 'GPIO15' },
    { physical: 21, gpio: 16, name: 'GPIO16' },
    { physical: 22, gpio: 17, name: 'GPIO17' },
    { physical: 23, gpio: 34, name: 'GPIO34' },
    { physical: 24, gpio: 35, name: 'GPIO35' },
    { physical: 25, gpio: 36, name: 'GPIO36' },
    { physical: 26, gpio: 39, name: 'GPIO39' },
    { physical: 27, type: '3v3', name: '3.3V' },
    { physical: 28, type: 'gnd', name: 'GND' },
    { physical: 29, type: 'en', name: 'EN' },
    { physical: 30, gpio: 38, name: 'GPIO38' },
    { physical: 31, gpio: 37, name: 'GPIO37' },
    { physical: 32, gpio: 0, name: 'GPIO0' },  // 可能重复，需要检查
    { physical: 33, gpio: 2, name: 'GPIO2' },  // 可能重复
    { physical: 34, gpio: 4, name: 'GPIO4' },  // 可能重复
    { physical: 35, gpio: 5, name: 'GPIO5' },  // 可能重复
    { physical: 36, type: 'gnd', name: 'GND' },
    { physical: 37, type: 'vcc', name: 'VCC' },
    { physical: 38, type: 'gnd', name: 'GND' },
  ];

  // 创建左侧引脚
  leftPins.forEach(({ physical, gpio: gpioNum, name }) => {
    if (gpioNum !== undefined) {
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
    if (type === 'gnd') {
      pins.push({
        id: `board-pin-${physical}`,
        name: 'GND',
        number: -physical,
        signals: [power('GND')],
        description: '电源地',
        position: {
          side: 'right',
          index: physical - 19,
          physicalPinNumber: physical,
        },
      });
    } else if (type === '3v3' || type === 'vcc') {
      pins.push({
        id: `board-pin-${physical}`,
        name: type === '3v3' ? '3.3V' : 'VCC',
        number: -physical,
        signals: [power('VCC', 3.3)],
        description: '3.3V 电源输出',
        position: {
          side: 'right',
          index: physical - 19,
          physicalPinNumber: physical,
        },
        constraints: {
          voltageRange: {
            min: 2.2,
            max: 3.6,
            nominal: 3.3,
          },
        },
      });
    } else if (type === 'en') {
      pins.push({
        id: `board-pin-${physical}`,
        name: 'EN',
        number: -physical,
        signals: [gpio()],
        description: '使能引脚',
        position: {
          side: 'right',
          index: physical - 19,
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
            index: physical - 19,
            physicalPinNumber: physical,
          },
        });
      }
    }
  });

  return pins;
}

