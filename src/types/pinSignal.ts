// 引脚信号类型定义 - 借鉴 wokwi-elements 的设计
export type PinSignalInfo =
  | {
      type: 'i2c';
      signal: 'SDA' | 'SCL';
      bus?: number;
    }
  | {
      type: 'spi';
      signal: 'SCK' | 'MOSI' | 'MISO' | 'SS';
      bus?: number;
    }
  | {
      type: 'uart';
      signal: 'RX' | 'TX';
      bus?: number;
    }
  | {
      type: 'power';
      signal: 'GND' | 'VCC';
      voltage?: number;
    }
  | {
      type: 'pwm';
      channel?: number;
    }
  | {
      type: 'adc';
      channel?: number;
    }
  | {
      type: 'dac';
      channel?: number;
    }
  | {
      type: 'touch';
      channel?: number;
    }
  | {
      type: 'gpio';
    };

// 扩展引脚定义，添加坐标和信号信息
export interface PinInfo {
  /** 引脚唯一标识 */
  pinId: string;
  /** 引脚名称 */
  name: string;
  /** SVG 中的 x 坐标 */
  x: number;
  /** SVG 中的 y 坐标 */
  y: number;
  /** 引脚信号信息 */
  signals: PinSignalInfo[];
  /** 引脚编号（可选） */
  number?: number;
  /** 引脚描述（可选） */
  description?: string;
}

// 辅助函数：创建 I2C 信号
export const i2c = (signal: 'SCL' | 'SDA', bus = 0): PinSignalInfo => ({
  type: 'i2c',
  signal,
  bus,
});

// 辅助函数：创建 SPI 信号
export const spi = (signal: 'SCK' | 'MOSI' | 'MISO' | 'SS', bus = 0): PinSignalInfo => ({
  type: 'spi',
  signal,
  bus,
});

// 辅助函数：创建 UART 信号
export const uart = (signal: 'RX' | 'TX', bus = 0): PinSignalInfo => ({
  type: 'uart',
  signal,
  bus,
});

// 辅助函数：创建电源信号
export const power = (signal: 'GND' | 'VCC', voltage?: number): PinSignalInfo => ({
  type: 'power',
  signal,
  voltage,
});

// 辅助函数：创建 PWM 信号
export const pwm = (channel?: number): PinSignalInfo => ({
  type: 'pwm',
  channel,
});

// 辅助函数：创建 ADC 信号
export const adc = (channel?: number): PinSignalInfo => ({
  type: 'adc',
  channel,
});

// 辅助函数：创建 DAC 信号
export const dac = (channel?: number): PinSignalInfo => ({
  type: 'dac',
  channel,
});

// 辅助函数：创建触摸信号
export const touch = (channel?: number): PinSignalInfo => ({
  type: 'touch',
  channel,
});

// 辅助函数：创建 GPIO 信号
export const gpio = (): PinSignalInfo => ({
  type: 'gpio',
});

