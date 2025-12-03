import { PinDefinition, PinType, PinFunction } from '@/types'

export const ESP32_PINS: PinDefinition[] = [
  // GPIO 引脚
  { id: 'gpio0', name: 'GPIO0', number: 0, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.BOOT] },
  { id: 'gpio1', name: 'GPIO1', number: 1, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.UART] },
  { id: 'gpio2', name: 'GPIO2', number: 2, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'gpio3', name: 'GPIO3', number: 3, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.UART] },
  { id: 'gpio4', name: 'GPIO4', number: 4, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'gpio5', name: 'GPIO5', number: 5, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'gpio6', name: 'GPIO6', number: 6, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'gpio7', name: 'GPIO7', number: 7, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'gpio8', name: 'GPIO8', number: 8, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'gpio9', name: 'GPIO9', number: 9, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'gpio10', name: 'GPIO10', number: 10, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'gpio11', name: 'GPIO11', number: 11, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'gpio12', name: 'GPIO12', number: 12, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'gpio13', name: 'GPIO13', number: 13, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'gpio14', name: 'GPIO14', number: 14, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'gpio15', name: 'GPIO15', number: 15, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'gpio16', name: 'GPIO16', number: 16, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'gpio17', name: 'GPIO17', number: 17, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'gpio18', name: 'GPIO18', number: 18, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'gpio19', name: 'GPIO19', number: 19, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'gpio21', name: 'GPIO21', number: 21, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.I2C] },
  { id: 'gpio22', name: 'GPIO22', number: 22, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.I2C] },
  { id: 'gpio23', name: 'GPIO23', number: 23, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'gpio25', name: 'GPIO25', number: 25, type: PinType.ANALOG, functions: [PinFunction.GPIO, PinFunction.ADC, PinFunction.DAC] },
  { id: 'gpio26', name: 'GPIO26', number: 26, type: PinType.ANALOG, functions: [PinFunction.GPIO, PinFunction.ADC, PinFunction.DAC] },
  { id: 'gpio27', name: 'GPIO27', number: 27, type: PinType.ANALOG, functions: [PinFunction.GPIO, PinFunction.ADC] },
  { id: 'gpio32', name: 'GPIO32', number: 32, type: PinType.ANALOG, functions: [PinFunction.GPIO, PinFunction.ADC] },
  { id: 'gpio33', name: 'GPIO33', number: 33, type: PinType.ANALOG, functions: [PinFunction.GPIO, PinFunction.ADC] },
  { id: 'gpio34', name: 'GPIO34', number: 34, type: PinType.ANALOG, functions: [PinFunction.GPIO, PinFunction.ADC] },
  { id: 'gpio35', name: 'GPIO35', number: 35, type: PinType.ANALOG, functions: [PinFunction.GPIO, PinFunction.ADC] },
  { id: 'gpio36', name: 'GPIO36', number: 36, type: PinType.ANALOG, functions: [PinFunction.GPIO, PinFunction.ADC] },
  { id: 'gpio39', name: 'GPIO39', number: 39, type: PinType.ANALOG, functions: [PinFunction.GPIO, PinFunction.ADC] },
  
  // 电源引脚
  { id: 'vcc', name: 'VCC', number: -1, type: PinType.POWER, functions: [PinFunction.VCC], voltage: 3.3 },
  { id: 'gnd', name: 'GND', number: -2, type: PinType.GROUND, functions: [PinFunction.GND] },
  { id: '3v3', name: '3.3V', number: -3, type: PinType.POWER, functions: [PinFunction.VCC], voltage: 3.3 },
  { id: '5v', name: '5V', number: -4, type: PinType.POWER, functions: [PinFunction.VCC], voltage: 5.0 },
  
  // 特殊功能引脚
  { id: 'en', name: 'EN', number: -5, type: PinType.DIGITAL, functions: [PinFunction.RESET] },
  { id: 'vin', name: 'VIN', number: -6, type: PinType.POWER, functions: [PinFunction.VCC], voltage: 5.0 },
]
