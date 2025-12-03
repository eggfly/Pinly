/**
 * ESP32-S3 芯片完整实现
 * 参考 ESP32-S3 DevKitC Pinout Reference Guide
 * 包含完整的 45 个 GPIO 引脚定义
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
  IODriveType,
  IOPullType,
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

      // 检查 Flash/PSRAM 引脚（GPIO 26-32）
      if (pin.number && pin.number >= 26 && pin.number <= 32) {
        violations.push({
          type: 'flash',
          severity: 'critical',
          message: `引脚 ${pin.name} 连接到内部 Flash/PSRAM，不应使用`,
          pinIds: [pin.id],
          suggestion: '这些引脚用于 Flash/PSRAM 通信，请使用其他引脚',
        });
      }

      // 检查 I2C 引脚必须使用 Open-Drain
      const i2cSignal = pin.signals.find(s => s.type === 'i2c');
      if (i2cSignal && pin.defaultDriveType !== IODriveType.OPEN_DRAIN) {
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
export class ESP32S3ChipComplete extends BaseChip {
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

    const pins: PinDefinition[] = createESP32S3CompletePins();

    super(metadata, pins);
  }

  getDesignRulesChecker(): IDesignRulesChecker {
    return new ESP32S3DesignRulesChecker();
  }
}

/**
 * 创建 ESP32-S3 完整引脚定义
 * 参考 ESP32-S3 DevKitC Pinout Reference Guide
 */
function createESP32S3CompletePins(): PinDefinition[] {
  const pins: PinDefinition[] = [];

  // ========== Strapping Pins ==========
  
  // GPIO 0 - Strapping Pin, SPI boot pin
  pins.push({
    id: 'gpio0',
    name: 'GPIO0',
    number: 0,
    signals: [gpio(), strapping('SPI boot pin'), rtc(0)],
    description: 'SPI boot pin，必须外部上拉或下拉',
    constraints: {
      isStrappingPin: true,
      strappingFunction: 'SPI boot pin，外部下拉会导致无法进入 BOOT 模式',
      restrictions: ['外部下拉会导致无法进入 BOOT 模式，影响 Flash 烧录'],
    },
    defaultDriveType: IODriveType.PUSH_PULL,
    rtcGpio: 0,
  });

  // GPIO 3 - Strapping Pin, JTAG_SEL
  pins.push({
    id: 'gpio3',
    name: 'GPIO3',
    number: 3,
    signals: [gpio(), uart('RX', 0), strapping('JTAG_SEL'), rtc(3)],
    description: 'UART0 RX，JTAG_SEL strapping pin',
    constraints: {
      isStrappingPin: true,
      strappingFunction: 'JTAG_SEL pin',
    },
    defaultDriveType: IODriveType.PUSH_PULL,
    defaultPullType: IOPullType.INTERNAL_PULLUP,
    rtcGpio: 3,
  });

  // GPIO 45 - Strapping Pin, VDD_SPI voltage selection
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

  // GPIO 46 - Strapping Pin, VDD_SPI voltage selection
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

  // ========== I2C 总线 ==========
  
  // GPIO 8 - I2C0 SDA (默认)
  pins.push({
    id: 'gpio8',
    name: 'GPIO8',
    number: 8,
    signals: [gpio(), i2c('SDA', 0), touch(8), rtc(8)],
    description: 'I2C0 SDA（默认），Touch8',
    defaultDriveType: IODriveType.OPEN_DRAIN,
    defaultPullType: IOPullType.INTERNAL_PULLUP,
    touchChannel: 8,
    rtcGpio: 8,
  });

  // GPIO 9 - I2C0 SCL (默认)
  pins.push({
    id: 'gpio9',
    name: 'GPIO9',
    number: 9,
    signals: [gpio(), i2c('SCL', 0), touch(9), rtc(9)],
    description: 'I2C0 SCL（默认），Touch9',
    defaultDriveType: IODriveType.OPEN_DRAIN,
    defaultPullType: IOPullType.INTERNAL_PULLUP,
    touchChannel: 9,
    rtcGpio: 9,
  });

  // GPIO 1 - I2C1 SDA (可选)
  pins.push({
    id: 'gpio1',
    name: 'GPIO1',
    number: 1,
    signals: [gpio(), i2c('SDA', 1), adc(0, 'adc1'), touch(1), rtc(1)],
    description: 'I2C1 SDA，ADC1_CH0，Touch1',
    defaultDriveType: IODriveType.OPEN_DRAIN,
    defaultPullType: IOPullType.INTERNAL_PULLUP,
    adcChannel: 0,
    touchChannel: 1,
    rtcGpio: 1,
  });

  // GPIO 2 - I2C1 SCL (可选)
  pins.push({
    id: 'gpio2',
    name: 'GPIO2',
    number: 2,
    signals: [gpio(), i2c('SCL', 1), adc(1, 'adc1'), touch(2), rtc(2)],
    description: 'I2C1 SCL，ADC1_CH1，Touch2',
    defaultDriveType: IODriveType.OPEN_DRAIN,
    defaultPullType: IOPullType.INTERNAL_PULLUP,
    adcChannel: 1,
    touchChannel: 2,
    rtcGpio: 2,
  });

  // ========== SPI 总线 ==========
  
  // HSPI (SPI2) - 默认引脚
  pins.push({
    id: 'gpio11',
    name: 'GPIO11',
    number: 11,
    signals: [gpio(), spi('MOSI', 2), adc(0, 'adc2'), touch(11), rtc(11)],
    description: 'HSPI (SPI2) MOSI（默认），ADC2_CH0，Touch11',
    defaultDriveType: IODriveType.PUSH_PULL,
    adcChannel: 0,
    touchChannel: 11,
    rtcGpio: 11,
  });

  pins.push({
    id: 'gpio13',
    name: 'GPIO13',
    number: 13,
    signals: [gpio(), spi('MISO', 2), adc(2, 'adc2'), touch(13), rtc(13)],
    description: 'HSPI (SPI2) MISO（默认），ADC2_CH2，Touch13',
    defaultDriveType: IODriveType.PUSH_PULL,
    adcChannel: 2,
    touchChannel: 13,
    rtcGpio: 13,
  });

  pins.push({
    id: 'gpio12',
    name: 'GPIO12',
    number: 12,
    signals: [gpio(), spi('SCK', 2), adc(1, 'adc2'), touch(12), rtc(12)],
    description: 'HSPI (SPI2) SCK（默认），ADC2_CH1，Touch12',
    defaultDriveType: IODriveType.PUSH_PULL,
    adcChannel: 1,
    touchChannel: 12,
    rtcGpio: 12,
  });

  pins.push({
    id: 'gpio10',
    name: 'GPIO10',
    number: 10,
    signals: [gpio(), spi('CS', 2), adc(9, 'adc1'), touch(10), rtc(10)],
    description: 'HSPI (SPI2) CS（默认），ADC1_CH9，Touch10',
    defaultDriveType: IODriveType.PUSH_PULL,
    adcChannel: 9,
    touchChannel: 10,
    rtcGpio: 10,
  });

  // VSPI (SPI3) - 默认引脚
  pins.push({
    id: 'gpio35',
    name: 'GPIO35',
    number: 35,
    signals: [gpio(), spi('MOSI', 3)],
    description: 'VSPI (SPI3) MOSI（默认）',
    defaultDriveType: IODriveType.PUSH_PULL,
  });

  pins.push({
    id: 'gpio37',
    name: 'GPIO37',
    number: 37,
    signals: [gpio(), spi('MISO', 3)],
    description: 'VSPI (SPI3) MISO（默认）',
    defaultDriveType: IODriveType.PUSH_PULL,
  });

  pins.push({
    id: 'gpio36',
    name: 'GPIO36',
    number: 36,
    signals: [gpio(), spi('SCK', 3)],
    description: 'VSPI (SPI3) SCK（默认）',
    defaultDriveType: IODriveType.PUSH_PULL,
  });

  pins.push({
    id: 'gpio39',
    name: 'GPIO39',
    number: 39,
    signals: [gpio(), spi('CS', 3)],
    description: 'VSPI (SPI3) CS（默认）',
    defaultDriveType: IODriveType.PUSH_PULL,
  });

  // ========== UART ==========
  
  // UART0 - 固定引脚，不能更改
  pins.push({
    id: 'gpio43',
    name: 'GPIO43',
    number: 43,
    signals: [gpio(), uart('TX', 0)],
    description: 'UART0 TX（固定，不能更改）',
    defaultDriveType: IODriveType.PUSH_PULL,
  });

  pins.push({
    id: 'gpio44',
    name: 'GPIO44',
    number: 44,
    signals: [gpio(), uart('RX', 0)],
    description: 'UART0 RX（固定，不能更改）',
    defaultDriveType: IODriveType.PUSH_PULL,
  });

  // UART1 - 默认引脚（可更改）
  pins.push({
    id: 'gpio17',
    name: 'GPIO17',
    number: 17,
    signals: [gpio(), uart('TX', 1), adc(6, 'adc2'), dac(1), rtc(17)],
    description: 'UART1 TX（默认，可更改），ADC2_CH6，DAC1',
    defaultDriveType: IODriveType.PUSH_PULL,
    adcChannel: 6,
    dacChannel: 1,
    rtcGpio: 17,
  });

  pins.push({
    id: 'gpio18',
    name: 'GPIO18',
    number: 18,
    signals: [gpio(), uart('RX', 1), adc(7, 'adc2'), dac(2), rtc(18)],
    description: 'UART1 RX（默认，可更改），ADC2_CH7，DAC2',
    defaultDriveType: IODriveType.PUSH_PULL,
    adcChannel: 7,
    dacChannel: 2,
    rtcGpio: 18,
  });

  // ========== ADC 通道 ==========
  // ADC1: GPIO 1-10 (CH0-CH9)
  // ADC2: GPIO 11-20 (CH0-CH9)
  
  // GPIO 4-7, 15-20 已在上面定义，这里补充剩余的
  
  pins.push({
    id: 'gpio4',
    name: 'GPIO4',
    number: 4,
    signals: [gpio(), adc(3, 'adc1'), touch(4), rtc(4)],
    description: 'ADC1_CH3，Touch4',
    defaultDriveType: IODriveType.PUSH_PULL,
    adcChannel: 3,
    touchChannel: 4,
    rtcGpio: 4,
  });

  pins.push({
    id: 'gpio5',
    name: 'GPIO5',
    number: 5,
    signals: [gpio(), adc(4, 'adc1'), touch(5), rtc(5)],
    description: 'ADC1_CH4，Touch5',
    defaultDriveType: IODriveType.PUSH_PULL,
    adcChannel: 4,
    touchChannel: 5,
    rtcGpio: 5,
  });

  pins.push({
    id: 'gpio6',
    name: 'GPIO6',
    number: 6,
    signals: [gpio(), adc(5, 'adc1'), touch(6), rtc(6)],
    description: 'ADC1_CH5，Touch6',
    defaultDriveType: IODriveType.PUSH_PULL,
    adcChannel: 5,
    touchChannel: 6,
    rtcGpio: 6,
  });

  pins.push({
    id: 'gpio7',
    name: 'GPIO7',
    number: 7,
    signals: [gpio(), adc(6, 'adc1'), touch(7), rtc(7)],
    description: 'ADC1_CH6，Touch7',
    defaultDriveType: IODriveType.PUSH_PULL,
    adcChannel: 6,
    touchChannel: 7,
    rtcGpio: 7,
  });

  pins.push({
    id: 'gpio15',
    name: 'GPIO15',
    number: 15,
    signals: [gpio(), adc(4, 'adc2'), rtc(15)],
    description: 'ADC2_CH4',
    defaultDriveType: IODriveType.PUSH_PULL,
    adcChannel: 4,
    rtcGpio: 15,
  });

  pins.push({
    id: 'gpio16',
    name: 'GPIO16',
    number: 16,
    signals: [gpio(), adc(5, 'adc2'), rtc(16)],
    description: 'ADC2_CH5',
    defaultDriveType: IODriveType.PUSH_PULL,
    adcChannel: 5,
    rtcGpio: 16,
  });

  pins.push({
    id: 'gpio19',
    name: 'GPIO19',
    number: 19,
    signals: [gpio(), adc(8, 'adc2'), rtc(19)],
    description: 'ADC2_CH8',
    defaultDriveType: IODriveType.PUSH_PULL,
    adcChannel: 8,
    rtcGpio: 19,
  });

  pins.push({
    id: 'gpio20',
    name: 'GPIO20',
    number: 20,
    signals: [gpio(), adc(9, 'adc2'), rtc(20)],
    description: 'ADC2_CH9',
    defaultDriveType: IODriveType.PUSH_PULL,
    adcChannel: 9,
    rtcGpio: 20,
  });

  // ========== DAC ==========
  // GPIO 17 DAC1 已在 UART 部分定义，这里只需要添加 DAC 信号
  const gpio17 = pins.find(p => p.id === 'gpio17');
  if (gpio17) {
    gpio17.signals.push(dac(1));
    gpio17.dacChannel = 1;
  }

  // GPIO 18 DAC2 已在上面定义

  // ========== Flash/PSRAM 引脚（不应使用）==========
  
  const flashPins = [
    { num: 26, signal: 'SPICS1' },
    { num: 27, signal: 'SPIHD' },
    { num: 28, signal: 'SPIWP' },
    { num: 29, signal: 'SPICS0' },
    { num: 30, signal: 'SPICLK' },
    { num: 31, signal: 'SPIQ' },
    { num: 32, signal: 'SPID' },
  ];

  flashPins.forEach(({ num, signal }) => {
    pins.push({
      id: `gpio${num}`,
      name: `GPIO${num}`,
      number: num,
      signals: [gpio()],
      description: `Flash/PSRAM ${signal}，不应使用`,
      constraints: {
        connectedToFlash: true,
        restrictions: ['连接到内部 Flash/PSRAM，不应使用'],
      },
    });
  });

  // ========== 普通 GPIO ==========
  
  const regularGpios = [14, 21, 33, 34, 38, 40, 41, 42, 47, 48];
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

  // GPIO 14 - Touch14
  const gpio14 = pins.find(p => p.id === 'gpio14');
  if (gpio14) {
    gpio14.signals.push(touch(14));
    gpio14.touchChannel = 14;
    gpio14.rtcGpio = 14;
    gpio14.description = '通用 GPIO，Touch14';
  }

  // GPIO 21 - RTC GPIO
  const gpio21 = pins.find(p => p.id === 'gpio21');
  if (gpio21) {
    gpio21.rtcGpio = 21;
  }

  // ========== 电源引脚 ==========
  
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

