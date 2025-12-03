// 引脚布局工具函数 - 借鉴 wokwi-elements 的设计思路
import { PinDefinition } from '@/types'
import { PinInfo, PinSignalInfo } from '@/types/pinSignal'

/**
 * ESP32 DevKit V1 引脚布局配置
 * 参考 wokwi-elements 的 esp32-devkit-v1-element.ts
 */
export const ESP32_DEVKIT_V1_LAYOUT = {
  // 左侧引脚 Y 坐标（从上到下，单位：mm，相对于 SVG viewBox）
  leftPinY: [158.5, 149, 139.5, 130.4, 120, 110.8, 101, 91.3, 81.7, 72.2, 62.9, 53.1, 44, 34, 24],
  // 右侧引脚 Y 坐标
  rightPinY: [158.5, 149, 139.5, 130.4, 120, 110.8, 101, 91.3, 81.7, 72.2, 62.9, 53.1, 44, 34, 24],
  // 左侧引脚 X 坐标
  leftPinX: 5,
  // 右侧引脚 X 坐标
  rightPinX: 101.3,
}

/**
 * 将 PinFunction 转换为 PinSignalInfo
 * 参考 wokwi-elements 的 pin.ts 设计
 */
export const convertFunctionsToSignals = (pin: PinDefinition): PinSignalInfo[] => {
  const signals: PinSignalInfo[] = []
  
  pin.functions.forEach(func => {
    switch (func) {
      case 'gpio':
        signals.push({ type: 'gpio' })
        break
      case 'i2c':
        // ESP32 默认 I2C: GPIO21 (SDA), GPIO22 (SCL)
        if (pin.name.includes('21') || pin.name.includes('SDA')) {
          signals.push({ type: 'i2c', signal: 'SDA', bus: 0 })
        } else if (pin.name.includes('22') || pin.name.includes('SCL')) {
          signals.push({ type: 'i2c', signal: 'SCL', bus: 0 })
        } else {
          signals.push({ type: 'i2c', signal: 'SDA', bus: 0 }) // 默认
        }
        break
      case 'spi':
        // ESP32 SPI: GPIO13 (MOSI), GPIO12 (MISO), GPIO14 (SCK), GPIO15 (SS)
        if (pin.name.includes('MOSI') || pin.name.includes('13')) {
          signals.push({ type: 'spi', signal: 'MOSI', bus: 0 })
        } else if (pin.name.includes('MISO') || pin.name.includes('12')) {
          signals.push({ type: 'spi', signal: 'MISO', bus: 0 })
        } else if (pin.name.includes('SCK') || pin.name.includes('14')) {
          signals.push({ type: 'spi', signal: 'SCK', bus: 0 })
        } else if (pin.name.includes('SS') || pin.name.includes('15')) {
          signals.push({ type: 'spi', signal: 'SS', bus: 0 })
        } else {
          signals.push({ type: 'spi', signal: 'MOSI', bus: 0 }) // 默认
        }
        break
      case 'uart':
        // ESP32 UART: GPIO1 (TX), GPIO3 (RX)
        if (pin.name.includes('RX') || pin.name.includes('3')) {
          signals.push({ type: 'uart', signal: 'RX', bus: 0 })
        } else if (pin.name.includes('TX') || pin.name.includes('1')) {
          signals.push({ type: 'uart', signal: 'TX', bus: 0 })
        } else {
          signals.push({ type: 'uart', signal: 'RX', bus: 0 }) // 默认
        }
        break
      case 'pwm':
        signals.push({ type: 'pwm' })
        break
      case 'adc':
        signals.push({ type: 'adc' })
        break
      case 'dac':
        signals.push({ type: 'dac' })
        break
      case 'touch':
        signals.push({ type: 'touch' })
        break
      case 'vcc':
        signals.push({ type: 'power', signal: 'VCC', voltage: pin.voltage || 3.3 })
        break
      case 'gnd':
        signals.push({ type: 'power', signal: 'GND' })
        break
    }
  })
  
  return signals
}

/**
 * 将 PinDefinition 数组转换为 PinInfo 数组
 * 使用 ESP32 DevKit V1 的引脚布局
 */
export const convertToPinInfo = (pins: PinDefinition[]): PinInfo[] => {
  const pinInfos: PinInfo[] = []
  
  // 按编号排序引脚（特殊引脚放在最后）
  const sortedPins = [...pins].sort((a, b) => {
    if (a.number < 0 && b.number < 0) return a.number - b.number
    if (a.number < 0) return 1
    if (b.number < 0) return -1
    return a.number - b.number
  })
  
  // 分离左右引脚
  const leftPins = sortedPins.slice(0, Math.min(ESP32_DEVKIT_V1_LAYOUT.leftPinY.length, Math.ceil(sortedPins.length / 2)))
  const rightPins = sortedPins.slice(leftPins.length, leftPins.length + ESP32_DEVKIT_V1_LAYOUT.rightPinY.length)
  
  // 左侧引脚
  leftPins.forEach((pin, index) => {
    if (index < ESP32_DEVKIT_V1_LAYOUT.leftPinY.length) {
      pinInfos.push({
        pinId: pin.id,
        name: pin.name,
        x: ESP32_DEVKIT_V1_LAYOUT.leftPinX,
        y: ESP32_DEVKIT_V1_LAYOUT.leftPinY[index],
        signals: convertFunctionsToSignals(pin),
        number: pin.number,
        description: pin.description,
      })
    }
  })
  
  // 右侧引脚
  rightPins.forEach((pin, index) => {
    if (index < ESP32_DEVKIT_V1_LAYOUT.rightPinY.length) {
      pinInfos.push({
        pinId: pin.id,
        name: pin.name,
        x: ESP32_DEVKIT_V1_LAYOUT.rightPinX,
        y: ESP32_DEVKIT_V1_LAYOUT.rightPinY[index],
        signals: convertFunctionsToSignals(pin),
        number: pin.number,
        description: pin.description,
      })
    }
  })
  
  return pinInfos
}

