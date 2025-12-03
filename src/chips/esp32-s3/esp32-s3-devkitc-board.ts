/**
 * ESP32-S3 DevKitC-1 开发板实现
 * 参考 ESP32-S3 DevKitC Pinout Reference Guide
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
import { ESP32S3ChipComplete } from './esp32-s3-chip-complete';

/**
 * ESP32-S3 DevKitC Board 设计规则检查器
 */
class ESP32S3DevKitCBoardRulesChecker implements IDesignRulesChecker {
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
          suggestion: pin.constraints.strappingFunction || '请参考 ESP32-S3 启动模式文档',
        });
      }
    });

    return violations;
  }
}

/**
 * ESP32-S3 DevKitC-1 开发板实现
 * 引脚按照开发板物理引脚顺序排列
 */
export class ESP32S3DevKitCBoard extends BaseChip {
  constructor() {
    // 获取对应的芯片实例以复用引脚定义
    const chipInstance = new ESP32S3ChipComplete();

    const metadata: ChipMetadata = {
      id: 'esp32-s3-devkitc',
      name: 'ESP32-S3 DevKitC',
      deviceType: DeviceType.BOARD,
      family: 'esp32',
      model: 'esp32-s3',
      chipId: 'esp32-s3-chip',
      boardModel: 'devkitc-1',
      description: 'ESP32-S3 DevKitC-1 开发板，最流行的 ESP32-S3 开发板之一',
      imageUrl: 'https://i0.wp.com/randomnerdtutorials.com/wp-content/uploads/2024/09/ESP32-S3-pinout.jpg',
      specifications: {
        voltage: {
          min: 2.3,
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
          pwm: 8,
          adc: 20,
          dac: 2,
        },
      },
      features: [
        'WiFi',
        'Bluetooth 5',
        'USB-C 接口',
        '20x 12-bit ADC',
        '2x 8-bit DAC',
        '8x PWM',
        '14x Touch',
        '3x UART',
        '2x I2C',
        '3x SPI',
      ],
    };

    // 开发板引脚排列（根据 DevKitC-1 物理引脚顺序）
    const pins: PinDefinition[] = createESP32S3DevKitCPins(chipInstance);

    super(metadata, pins);
  }

  getDesignRulesChecker(): IDesignRulesChecker {
    return new ESP32S3DevKitCBoardRulesChecker();
  }
}

/**
 * 创建 ESP32-S3 DevKitC-1 开发板引脚定义
 * 引脚按照开发板物理引脚顺序排列
 * 参考：https://docs.espressif.com/projects/esp-idf/en/latest/esp32s3/hw-reference/esp32s3/user-guide-devkitc-1.html
 */
function createESP32S3DevKitCPins(chip: IChip): PinDefinition[] {
  const pins: PinDefinition[] = [];
  
  // 从芯片实例获取引脚定义
  const chipPins = chip.getPins();
  const pinMap = new Map(chipPins.map(p => [p.number, p]));

  // DevKitC-1 开发板引脚排列（左侧，从上到下）
  // 注意：这是开发板的物理引脚顺序，与芯片封装顺序不同
  
  // 左侧引脚（从上到下）
  const leftPins = [
    { physical: 1, gpio: 1, name: 'GPIO1' },   // ADC1_CH0, Touch1, I2C1 SDA
    { physical: 2, gpio: 2, name: 'GPIO2' },   // ADC1_CH1, Touch2, I2C1 SCL
    { physical: 3, gpio: 3, name: 'GPIO3' },     // UART0 RX, Strapping Pin
    { physical: 4, gpio: 4, name: 'GPIO4' },    // ADC1_CH3, Touch4
    { physical: 5, gpio: 5, name: 'GPIO5' },    // ADC1_CH4, Touch5
    { physical: 6, gpio: 6, name: 'GPIO6' },    // ADC1_CH5, Touch6
    { physical: 7, gpio: 7, name: 'GPIO7' },    // ADC1_CH6, Touch7
    { physical: 8, gpio: 8, name: 'GPIO8' },    // I2C0 SDA (默认), Touch8
    { physical: 9, gpio: 9, name: 'GPIO9' },    // I2C0 SCL (默认), Touch9
    { physical: 10, gpio: 10, name: 'GPIO10' }, // HSPI CS, ADC1_CH9, Touch10
    { physical: 11, gpio: 11, name: 'GPIO11' }, // HSPI MOSI, ADC2_CH0, Touch11
    { physical: 12, gpio: 12, name: 'GPIO12' }, // HSPI SCK, ADC2_CH1, Touch12
    { physical: 13, gpio: 13, name: 'GPIO13' }, // HSPI MISO, ADC2_CH2, Touch13
    { physical: 14, gpio: 14, name: 'GPIO14' }, // ADC2_CH3, Touch14
    { physical: 15, gpio: 15, name: 'GPIO15' }, // ADC2_CH4
    { physical: 16, gpio: 16, name: 'GPIO16' }, // ADC2_CH5
    { physical: 17, gpio: 17, name: 'GPIO17' }, // UART1 TX, ADC2_CH6, DAC1
    { physical: 18, gpio: 18, name: 'GPIO18' }, // UART1 RX, ADC2_CH7, DAC2
    { physical: 19, gpio: 19, name: 'GPIO19' }, // ADC2_CH8
    { physical: 20, gpio: 20, name: 'GPIO20' }, // ADC2_CH9
  ];

  // 右侧引脚（从上到下）
  const rightPins = [
    { physical: 21, gpio: 21, name: 'GPIO21' },
    { physical: 22, gpio: 33, name: 'GPIO33' },
    { physical: 23, gpio: 34, name: 'GPIO34' },
    { physical: 24, gpio: 35, name: 'GPIO35' }, // VSPI MOSI
    { physical: 25, gpio: 36, name: 'GPIO36' }, // VSPI SCK
    { physical: 26, gpio: 37, name: 'GPIO37' }, // VSPI MISO
    { physical: 27, gpio: 38, name: 'GPIO38' },
    { physical: 28, gpio: 39, name: 'GPIO39' }, // VSPI CS
    { physical: 29, gpio: 40, name: 'GPIO40' },
    { physical: 30, gpio: 41, name: 'GPIO41' },
    { physical: 31, gpio: 42, name: 'GPIO42' },
    { physical: 32, gpio: 43, name: 'GPIO43' }, // UART0 TX (固定)
    { physical: 33, gpio: 44, name: 'GPIO44' }, // UART0 RX (固定)
    { physical: 34, gpio: 45, name: 'GPIO45' }, // Strapping Pin
    { physical: 35, gpio: 46, name: 'GPIO46' }, // Strapping Pin
    { physical: 36, gpio: 47, name: 'GPIO47' },
    { physical: 37, gpio: 48, name: 'GPIO48' },
  ];

  // 创建左侧引脚
  leftPins.forEach(({ physical, gpio: gpioNum, name }) => {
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
  });

  // 创建右侧引脚
  rightPins.forEach(({ physical, gpio: gpioNum, name }) => {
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
  });

  // 添加电源引脚
  pins.push({
    id: 'board-3v3',
    name: '3.3V',
    number: -1,
    signals: [power('VCC', 3.3)],
    description: '3.3V 电源输出',
    position: {
      side: 'right',
      index: 0,
      physicalPinNumber: 38,
    },
    constraints: {
      voltageRange: {
        min: 2.3,
        max: 3.6,
        nominal: 3.3,
      },
    },
  });

  pins.push({
    id: 'board-gnd',
    name: 'GND',
    number: -2,
    signals: [power('GND')],
    description: '电源地',
    position: {
      side: 'right',
      index: 1,
      physicalPinNumber: 39,
    },
  });

  pins.push({
    id: 'board-en',
    name: 'EN',
    number: -3,
    signals: [gpio()],
    description: '使能引脚，连接到 3.3V 稳压器',
    position: {
      side: 'right',
      index: 2,
      physicalPinNumber: 40,
    },
  });

  return pins;
}

