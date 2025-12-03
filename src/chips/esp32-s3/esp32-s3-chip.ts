/**
 * ESP32-S3 芯片实现
 * 参考 ESP32-S3 技术参考手册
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
  qspi,
  power,
  touch,
  strapping,
} from '../../core/signals';
import { IODriveType, IOPullType } from '../../core/types';

/**
 * ESP32-S3 设计规则检查器
 */
class ESP32S3DesignRulesChecker implements IDesignRulesChecker {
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
        const severity = pin.number === 0 ? 'critical' : 'high';
        violations.push({
          type: 'strapping',
          severity,
          message: `引脚 ${pin.name} 是 Strapping Pin：${pin.constraints.strappingFunction}`,
          pinIds: [pin.id],
          suggestion: pin.constraints.strappingFunction || '请参考 ESP32-S3 启动模式文档',
        });

        // GPIO0 特殊检查
        if (pin.number === 0) {
          violations.push({
            type: 'strapping',
            severity: 'critical',
            message: 'GPIO0 是 SPI boot pin，外部下拉会导致无法进入 BOOT 模式',
            pinIds: [pin.id],
            suggestion: '请确保 GPIO0 有外部上拉或使用内部上拉，避免外部下拉',
          });
        }
      }

      // 检查 QSPI 引脚（用于 Flash/PSRAM）
      const qspiSignal = pin.signals.find(s => s.type === 'qspi');
      if (qspiSignal) {
        violations.push({
          type: 'flash',
          severity: 'high',
          message: `引脚 ${pin.name} 用于 QSPI Flash/PSRAM，不应随意分配`,
          pinIds: [pin.id],
          suggestion: '这些引脚用于 Flash/PSRAM 通信，除非必要否则不应使用',
        });
      }

      // 检查 I2C 引脚必须使用 Open-Drain
      const i2cSignal = pin.signals.find(s => s.type === 'i2c');
      if (i2cSignal && pin.defaultDriveType !== 'open-drain') {
        violations.push({
          type: 'electrical',
          severity: 'high',
          message: `引脚 ${pin.name} 用于 I2C，应使用 Open-Drain 模式`,
          pinIds: [pin.id],
          suggestion: 'I2C 协议要求使用 Open-Drain 模式',
        });
      }
    });

    return violations;
  }
}

/**
 * ESP32-S3 芯片实现
 */
export class ESP32S3Chip extends BaseChip {
  constructor() {
    const metadata: ChipMetadata = {
      id: 'esp32-s3-chip',
      name: 'ESP32-S3 Chip',
      deviceType: DeviceType.CHIP,
      family: 'esp32',
      model: 'esp32-s3',
      description: 'ESP32-S3 芯片（QFN-56 封装），支持 WiFi 和 Bluetooth 5，45 个可编程 GPIO',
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
        '45 个可编程 GPIO',
        '20x 12-bit ADC',
        '2x 8-bit DAC',
        '8x PWM',
        '14x Touch',
        '3x UART',
        '2x I2C',
        '3x SPI',
        'QSPI Flash/PSRAM',
      ],
    };

    const pins: PinDefinition[] = createESP32S3Pins();

    super(metadata, pins);
  }

  getDesignRulesChecker(): IDesignRulesChecker {
    return new ESP32S3DesignRulesChecker();
  }
}

/**
 * 创建 ESP32-S3 引脚定义
 */
function createESP32S3Pins(): PinDefinition[] {
  const pins: PinDefinition[] = [];

  // Strapping Pins
  pins.push({
    id: 'gpio0',
    name: 'GPIO0',
    number: 0,
    signals: [gpio(), strapping('SPI boot pin')],
    description: 'SPI boot pin，必须外部上拉或下拉',
    constraints: {
      isStrappingPin: true,
      strappingFunction: 'SPI boot pin，外部下拉会导致无法进入 BOOT 模式',
      restrictions: ['外部下拉会导致无法进入 BOOT 模式，影响 Flash 烧录'],
    },
    defaultDriveType: IODriveType.PUSH_PULL,
  });

  pins.push({
    id: 'gpio3',
    name: 'GPIO3',
    number: 3,
    signals: [gpio(), uart('RX', 0), strapping('JTAG_SEL')],
    description: 'UART0 RX，JTAG_SEL strapping pin',
    constraints: {
      isStrappingPin: true,
      strappingFunction: 'JTAG_SEL pin',
    },
    defaultDriveType: IODriveType.PUSH_PULL,
    defaultPullType: IOPullType.INTERNAL_PULLUP,
  });

  pins.push({
    id: 'gpio45',
    name: 'GPIO45',
    number: 45,
    signals: [gpio(), strapping('VDD_SPI voltage selection')],
    description: 'VDD_SPI 电压选择 strapping pin',
    constraints: {
      isStrappingPin: true,
      strappingFunction: 'VDD_SPI voltage selection',
    },
    defaultDriveType: IODriveType.PUSH_PULL,
    defaultPullType: IOPullType.INTERNAL_PULLUP,
  });

  pins.push({
    id: 'gpio46',
    name: 'GPIO46',
    number: 46,
    signals: [gpio(), strapping('VDD_SPI voltage selection')],
    description: 'VDD_SPI 电压选择 strapping pin',
    constraints: {
      isStrappingPin: true,
      strappingFunction: 'VDD_SPI voltage selection',
    },
    defaultDriveType: IODriveType.PUSH_PULL,
    defaultPullType: IOPullType.INTERNAL_PULLUP,
  });

  // I2C 总线
  pins.push({
    id: 'gpio1',
    name: 'GPIO1',
    number: 1,
    signals: [gpio(), i2c('SDA', 0), adc(1)],
    description: 'I2C0 SDA，ADC1_CH1',
    defaultDriveType: IODriveType.OPEN_DRAIN,
    defaultPullType: IOPullType.INTERNAL_PULLUP,
    adcChannel: 1,
  });

  pins.push({
    id: 'gpio2',
    name: 'GPIO2',
    number: 2,
    signals: [gpio(), i2c('SCL', 0), adc(2)],
    description: 'I2C0 SCL，ADC1_CH2',
    defaultDriveType: IODriveType.OPEN_DRAIN,
    defaultPullType: IOPullType.INTERNAL_PULLUP,
    adcChannel: 2,
  });

  pins.push({
    id: 'gpio8',
    name: 'GPIO8',
    number: 8,
    signals: [gpio(), i2c('SDA', 1)],
    description: 'I2C1 SDA',
    defaultDriveType: IODriveType.OPEN_DRAIN,
    defaultPullType: IOPullType.INTERNAL_PULLUP,
  });

  pins.push({
    id: 'gpio9',
    name: 'GPIO9',
    number: 9,
    signals: [gpio(), i2c('SCL', 1)],
    description: 'I2C1 SCL',
    defaultDriveType: IODriveType.OPEN_DRAIN,
    defaultPullType: IOPullType.INTERNAL_PULLUP,
  });

  // SPI 总线
  pins.push({
    id: 'gpio11',
    name: 'GPIO11',
    number: 11,
    signals: [gpio(), spi('MOSI', 2)],
    description: 'SPI2 MOSI',
    defaultDriveType: IODriveType.PUSH_PULL,
  });

  pins.push({
    id: 'gpio12',
    name: 'GPIO12',
    number: 12,
    signals: [gpio(), spi('MISO', 2)],
    description: 'SPI2 MISO',
    defaultDriveType: IODriveType.PUSH_PULL,
  });

  pins.push({
    id: 'gpio13',
    name: 'GPIO13',
    number: 13,
    signals: [gpio(), spi('SCK', 2)],
    description: 'SPI2 SCK',
    defaultDriveType: IODriveType.PUSH_PULL,
  });

  pins.push({
    id: 'gpio14',
    name: 'GPIO14',
    number: 14,
    signals: [gpio(), spi('CS', 2)],
    description: 'SPI2 CS',
    defaultDriveType: IODriveType.PUSH_PULL,
  });

  // QSPI (Flash/PSRAM)
  const qspiPins = [
    { num: 26, signal: 'CLK' },
    { num: 27, signal: 'CS' },
    { num: 28, signal: 'D0' },
    { num: 29, signal: 'D1' },
    { num: 30, signal: 'D2' },
    { num: 31, signal: 'D3' },
  ];

  qspiPins.forEach(({ num, signal }) => {
    pins.push({
      id: `gpio${num}`,
      name: `GPIO${num}`,
      number: num,
      signals: [gpio(), qspi(signal as any, 0)],
      description: `QSPI ${signal}，用于 Flash/PSRAM`,
      constraints: {
        restrictions: ['用于 Flash/PSRAM 通信，不应随意使用'],
      },
      defaultDriveType: IODriveType.PUSH_PULL,
    });
  });

  // UART
  pins.push({
    id: 'gpio43',
    name: 'GPIO43',
    number: 43,
    signals: [gpio(), uart('TX', 0)],
    description: 'UART0 TX',
    defaultDriveType: IODriveType.PUSH_PULL,
  });

  pins.push({
    id: 'gpio44',
    name: 'GPIO44',
    number: 44,
    signals: [gpio(), uart('RX', 0)],
    description: 'UART0 RX',
    defaultDriveType: IODriveType.PUSH_PULL,
  });

  // ADC 和 Touch
  pins.push({
    id: 'gpio4',
    name: 'GPIO4',
    number: 4,
    signals: [gpio(), adc(3), touch(0)],
    description: 'ADC1_CH3, Touch0',
    defaultDriveType: IODriveType.PUSH_PULL,
    adcChannel: 3,
    touchChannel: 0,
  });

  pins.push({
    id: 'gpio5',
    name: 'GPIO5',
    number: 5,
    signals: [gpio(), adc(4), touch(1)],
    description: 'ADC1_CH4, Touch1',
    defaultDriveType: IODriveType.PUSH_PULL,
    adcChannel: 4,
    touchChannel: 1,
  });

  // DAC
  pins.push({
    id: 'gpio17',
    name: 'GPIO17',
    number: 17,
    signals: [gpio(), dac(1)],
    description: 'DAC1',
    defaultDriveType: IODriveType.PUSH_PULL,
    dacChannel: 1,
  });

  pins.push({
    id: 'gpio18',
    name: 'GPIO18',
    number: 18,
    signals: [gpio(), dac(2)],
    description: 'DAC2',
    defaultDriveType: IODriveType.PUSH_PULL,
    dacChannel: 2,
  });

  // 普通 GPIO（示例，实际应该包含所有 45 个 GPIO）
  const regularGpios = [6, 7, 10, 15, 16, 19, 20, 21, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 47, 48];
  regularGpios.forEach(num => {
    pins.push({
      id: `gpio${num}`,
      name: `GPIO${num}`,
      number: num,
      signals: [gpio()],
      description: '通用 GPIO',
      defaultDriveType: IODriveType.PUSH_PULL,
      defaultPullType: IOPullType.INTERNAL_PULLUP,
    });
  });

  // 电源引脚
  pins.push({
    id: 'vdd3p3',
    name: 'VDD3P3',
    number: -1,
    signals: [power('VCC', 3.3)],
    description: '3.3V 电源',
    constraints: {
      voltageRange: {
        min: 2.3,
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

  return pins;
}

