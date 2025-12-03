/**
 * ESP32 芯片实现
 * 参考 ESP32 Pinout Reference 文档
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
  dac,
  i2c,
  spi,
  uart,
  power,
  touch,
  rtc,
  strapping,
} from '../../core/signals';

/**
 * ESP32 设计规则检查器
 */
class ESP32DesignRulesChecker implements IDesignRulesChecker {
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
          message: `引脚 ${pin.name} 是 Strapping Pin，需要特别注意`,
          pinIds: [pin.id],
          suggestion: pin.constraints.strappingFunction || '请参考 ESP32 启动模式文档',
        });
      }

      // 检查连接到 Flash 的引脚（GPIO 6-11）
      if (pin.constraints?.connectedToFlash) {
        violations.push({
          type: 'flash',
          severity: 'critical',
          message: `引脚 ${pin.name} 连接到内部 Flash，不应使用`,
          pinIds: [pin.id],
          suggestion: '这些引脚用于 Flash 通信，请使用其他引脚',
        });
      }

      // 检查输入专用引脚（GPIO 34, 35, 36, 39）
      if (pin.constraints?.inputOnly && allocation.functionName !== 'adc' && allocation.functionName !== 'gpio') {
        violations.push({
          type: 'electrical',
          severity: 'high',
          message: `引脚 ${pin.name} 仅支持输入功能`,
          pinIds: [pin.id],
          suggestion: '请使用其他支持输出的引脚',
        });
      }

      // 检查启动时高电平的引脚
      if (pin.constraints?.bootBehavior?.highAtBoot) {
        violations.push({
          type: 'boot',
          severity: 'medium',
          message: `引脚 ${pin.name} 在启动时为高电平`,
          pinIds: [pin.id],
          suggestion: '如果连接了输出设备，启动时可能会有意外行为',
        });
      }
    });

    return violations;
  }
}

/**
 * ESP32 芯片实现
 */
export class ESP32Chip extends BaseChip {
  constructor() {
    const metadata: ChipMetadata = {
      id: 'esp32-chip',
      name: 'ESP32 Chip',
      deviceType: DeviceType.CHIP,
      family: 'esp32',
      model: 'esp32-wroom-32',
      description: 'ESP32 芯片（QFN 封装），支持 WiFi 和 Bluetooth',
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

    const pins: PinDefinition[] = createESP32Pins();

    super(metadata, pins);
  }

  getDesignRulesChecker(): IDesignRulesChecker {
    return new ESP32DesignRulesChecker();
  }
}

/**
 * 创建 ESP32 引脚定义
 * 参考 ESP32 Pinout Reference 文档
 */
function createESP32Pins(): PinDefinition[] {
  const pins: PinDefinition[] = [];

  // GPIO 0 - Strapping Pin, Boot mode
  pins.push({
    id: 'gpio0',
    name: 'GPIO0',
    number: 0,
    signals: [gpio(), strapping('Boot mode'), touch(1)],
    description: '启动模式选择引脚',
    constraints: {
      isStrappingPin: true,
      strappingFunction: '必须为 LOW 才能进入烧录模式',
      bootBehavior: {
        pwmAtBoot: true,
        description: '启动时输出 PWM',
      },
    },
  });

  // GPIO 1 - TX pin, Debug output
  pins.push({
    id: 'gpio1',
    name: 'GPIO1',
    number: 1,
    signals: [gpio(), uart('TX', 0)],
    description: 'UART0 TX，启动时用于调试输出',
    constraints: {
      bootBehavior: {
        description: '启动时用于调试输出',
      },
    },
  });

  // GPIO 2 - Connected to LED, Strapping Pin
  pins.push({
    id: 'gpio2',
    name: 'GPIO2',
    number: 2,
    signals: [gpio(), touch(2)],
    description: '连接到板载 LED',
    constraints: {
      isStrappingPin: true,
      strappingFunction: '必须为浮空或 LOW 才能进入烧录模式',
    },
  });

  // GPIO 3 - RX pin, HIGH at boot
  pins.push({
    id: 'gpio3',
    name: 'GPIO3',
    number: 3,
    signals: [gpio(), uart('RX', 0)],
    description: 'UART0 RX',
    constraints: {
      bootBehavior: {
        highAtBoot: true,
        description: '启动时为高电平',
      },
    },
  });

  // GPIO 4 - OK
  pins.push({
    id: 'gpio4',
    name: 'GPIO4',
    number: 4,
    signals: [gpio(), touch(0), adc(3, 'adc2')],
    description: '通用 GPIO，支持 Touch 和 ADC',
  });

  // GPIO 5 - Strapping Pin, PWM at boot
  pins.push({
    id: 'gpio5',
    name: 'GPIO5',
    number: 5,
    signals: [gpio(), adc(4, 'adc2')],
    description: 'Strapping Pin',
    constraints: {
      isStrappingPin: true,
      strappingFunction: '必须为 HIGH 才能正常启动',
      bootBehavior: {
        pwmAtBoot: true,
      },
    },
  });

  // GPIO 6-11 - Connected to Flash (不应使用)
  for (let i = 6; i <= 11; i++) {
    pins.push({
      id: `gpio${i}`,
      name: `GPIO${i}`,
      number: i,
      signals: [gpio()],
      description: '连接到内部 Flash，不应使用',
      constraints: {
        connectedToFlash: true,
        restrictions: ['连接到内部 SPI Flash，不应使用'],
      },
    });
  }

  // GPIO 12 - Strapping Pin, Boot fails if pulled high
  pins.push({
    id: 'gpio12',
    name: 'GPIO12',
    number: 12,
    signals: [gpio(), adc(5, 'adc2')],
    description: 'Strapping Pin',
    constraints: {
      isStrappingPin: true,
      strappingFunction: '如果上拉会导致启动失败',
    },
  });

  // GPIO 13 - OK
  pins.push({
    id: 'gpio13',
    name: 'GPIO13',
    number: 13,
    signals: [gpio(), touch(4), adc(4, 'adc2')],
    description: '通用 GPIO，支持 Touch 和 ADC',
  });

  // GPIO 14 - PWM at boot
  pins.push({
    id: 'gpio14',
    name: 'GPIO14',
    number: 14,
    signals: [gpio(), touch(6), adc(6, 'adc2')],
    description: '通用 GPIO',
    constraints: {
      bootBehavior: {
        pwmAtBoot: true,
      },
    },
  });

  // GPIO 15 - Strapping Pin, PWM at boot
  pins.push({
    id: 'gpio15',
    name: 'GPIO15',
    number: 15,
    signals: [gpio(), touch(3), adc(3, 'adc2')],
    description: 'Strapping Pin',
    constraints: {
      isStrappingPin: true,
      strappingFunction: '必须为 HIGH 才能正常启动',
      bootBehavior: {
        pwmAtBoot: true,
      },
    },
  });

  // GPIO 16-19 - OK
  for (let i = 16; i <= 19; i++) {
    pins.push({
      id: `gpio${i}`,
      name: `GPIO${i}`,
      number: i,
      signals: [gpio()],
      description: '通用 GPIO',
    });
  }

  // GPIO 21 - I2C SDA
  pins.push({
    id: 'gpio21',
    name: 'GPIO21',
    number: 21,
    signals: [gpio(), i2c('SDA', 0)],
    description: 'I2C0 SDA（默认）',
  });

  // GPIO 22 - I2C SCL
  pins.push({
    id: 'gpio22',
    name: 'GPIO22',
    number: 22,
    signals: [gpio(), i2c('SCL', 0)],
    description: 'I2C0 SCL（默认）',
  });

  // GPIO 23 - SPI MOSI
  pins.push({
    id: 'gpio23',
    name: 'GPIO23',
    number: 23,
    signals: [gpio(), spi('MOSI', 2)],
    description: 'VSPI MOSI（默认）',
  });

  // GPIO 25 - ADC, DAC
  pins.push({
    id: 'gpio25',
    name: 'GPIO25',
    number: 25,
    signals: [gpio(), adc(8, 'adc2'), dac(1)],
    description: 'ADC2_CH8, DAC1',
  });

  // GPIO 26 - ADC, DAC
  pins.push({
    id: 'gpio26',
    name: 'GPIO26',
    number: 26,
    signals: [gpio(), adc(9, 'adc2'), dac(2)],
    description: 'ADC2_CH9, DAC2',
  });

  // GPIO 27 - ADC, Touch
  pins.push({
    id: 'gpio27',
    name: 'GPIO27',
    number: 27,
    signals: [gpio(), adc(7, 'adc2'), touch(7)],
    description: 'ADC2_CH7, Touch7',
  });

  // GPIO 32 - ADC, Touch
  pins.push({
    id: 'gpio32',
    name: 'GPIO32',
    number: 32,
    signals: [gpio(), adc(4, 'adc1'), touch(9)],
    description: 'ADC1_CH4, Touch9',
  });

  // GPIO 33 - ADC, Touch
  pins.push({
    id: 'gpio33',
    name: 'GPIO33',
    number: 33,
    signals: [gpio(), adc(5, 'adc1'), touch(8)],
    description: 'ADC1_CH5, Touch8',
  });

  // GPIO 34-39 - Input only, ADC
  const inputOnlyPins = [
    { num: 34, adc: 6, rtc: 4 },
    { num: 35, adc: 7, rtc: 5 },
    { num: 36, adc: 0, rtc: 0 },
    { num: 39, adc: 3, rtc: 3 },
  ];

  inputOnlyPins.forEach(({ num, adc: adcCh, rtc: rtcGpio }) => {
    pins.push({
      id: `gpio${num}`,
      name: `GPIO${num}`,
      number: num,
      signals: [gpio(), adc(adcCh, 'adc1'), rtc(rtcGpio)],
      description: '输入专用引脚，ADC1',
      constraints: {
        inputOnly: true,
        restrictions: ['仅支持输入，无内部上拉下拉'],
      },
    });
  });

  // 电源引脚
  pins.push({
    id: 'vcc',
    name: 'VCC',
    number: -1,
    signals: [power('VCC')],
    description: '电源正极',
    constraints: {
      voltageRange: {
        min: 2.2,
        max: 3.6,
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
    id: '3v3',
    name: '3.3V',
    number: -3,
    signals: [power('VCC', 3.3)],
    description: '3.3V 电源',
  });

  pins.push({
    id: '5v',
    name: '5V',
    number: -4,
    signals: [power('VCC', 5.0)],
    description: '5V 电源（通过 LDO 转换为 3.3V）',
  });

  // EN 引脚
  pins.push({
    id: 'en',
    name: 'EN',
    number: -5,
    signals: [gpio()],
    description: '使能引脚，连接到 3.3V 稳压器',
  });

  // VIN 引脚
  pins.push({
    id: 'vin',
    name: 'VIN',
    number: -6,
    signals: [power('VCC', 5.0)],
    description: '外部电源输入（5V）',
  });

  return pins;
}

