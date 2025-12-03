/**
 * 信号创建辅助函数
 * 参考 wokwi-elements 的设计
 */

import { PinSignalInfo } from './types';

/**
 * 创建 I2C 信号
 */
export const i2c = (signal: 'SDA' | 'SCL', bus = 0): PinSignalInfo => ({
  type: 'i2c',
  signal,
  bus,
});

/**
 * 创建 SPI 信号
 */
/**
 * 创建 SPI 信号
 * RP2040 使用 RX/TX/CSn 命名，但实际对应 MISO/MOSI/CS
 */
export const spi = (
  signal: 'SCK' | 'MOSI' | 'MISO' | 'SS' | 'CS' | 'RX' | 'TX' | 'CSn',
  bus = 0
): PinSignalInfo => {
  // RP2040 兼容性映射
  const signalMap: Record<string, 'SCK' | 'MOSI' | 'MISO' | 'SS' | 'CS'> = {
    RX: 'MISO',
    TX: 'MOSI',
    CSn: 'CS',
  };
  
  return {
    type: 'spi',
    signal: signalMap[signal] || (signal as 'SCK' | 'MOSI' | 'MISO' | 'SS' | 'CS'),
    bus,
  };
};

/**
 * 创建 UART 信号
 */
export const uart = (signal: 'RX' | 'TX', bus = 0): PinSignalInfo => ({
  type: 'uart',
  signal,
  bus,
});

/**
 * 创建 QSPI 信号
 */
export const qspi = (signal: 'CLK' | 'CS' | 'D0' | 'D1' | 'D2' | 'D3' | 'CMD', bus = 0): PinSignalInfo => ({
  type: 'qspi',
  signal,
  bus,
});

/**
 * 创建电源信号
 */
export const power = (signal: 'GND' | 'VCC', voltage?: number): PinSignalInfo => ({
  type: 'power',
  signal,
  voltage,
});

/**
 * 创建 PWM 信号
 */
export const pwm = (channel?: number): PinSignalInfo => ({
  type: 'pwm',
  channel,
});

/**
 * 创建 ADC 信号
 */
export const adc = (channel?: number, unit?: 'adc1' | 'adc2'): PinSignalInfo => ({
  type: 'adc',
  channel,
  unit,
});

/**
 * 创建 DAC 信号
 */
export const dac = (channel?: number): PinSignalInfo => ({
  type: 'dac',
  channel,
});

/**
 * 创建触摸信号
 */
export const touch = (channel?: number): PinSignalInfo => ({
  type: 'touch',
  channel,
});

/**
 * 创建 GPIO 信号
 */
export const gpio = (): PinSignalInfo => ({
  type: 'gpio',
});

/**
 * 创建 RTC GPIO 信号
 */
export const rtc = (rtcGpio: number): PinSignalInfo => ({
  type: 'rtc',
  rtcGpio,
});

/**
 * 创建 Strapping Pin 信号
 */
export const strapping = (functionName?: string): PinSignalInfo => ({
  type: 'strapping',
  function: functionName,
});

/**
 * 便捷函数：GND
 */
export const GND = (): PinSignalInfo => power('GND');

/**
 * 便捷函数：VCC
 */
export const VCC = (voltage?: number): PinSignalInfo => power('VCC', voltage);

