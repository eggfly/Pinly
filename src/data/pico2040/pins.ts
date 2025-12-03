import { PinDefinition, PinType, PinFunction } from '@/types'

export const PICO2040_PINS: PinDefinition[] = [
  // GPIO 引脚
  { id: 'gpio0', name: 'GP0', number: 0, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.UART] },
  { id: 'gpio1', name: 'GP1', number: 1, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.UART] },
  { id: 'gpio2', name: 'GP2', number: 2, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.I2C] },
  { id: 'gpio3', name: 'GP3', number: 3, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.I2C] },
  { id: 'gpio4', name: 'GP4', number: 4, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.SPI] },
  { id: 'gpio5', name: 'GP5', number: 5, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.SPI] },
  { id: 'gpio6', name: 'GP6', number: 6, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.SPI] },
  { id: 'gpio7', name: 'GP7', number: 7, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.SPI] },
  { id: 'gpio8', name: 'GP8', number: 8, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.UART] },
  { id: 'gpio9', name: 'GP9', number: 9, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.UART] },
  { id: 'gpio10', name: 'GP10', number: 10, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.SPI] },
  { id: 'gpio11', name: 'GP11', number: 11, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.SPI] },
  { id: 'gpio12', name: 'GP12', number: 12, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.PWM] },
  { id: 'gpio13', name: 'GP13', number: 13, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.PWM] },
  { id: 'gpio14', name: 'GP14', number: 14, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.PWM] },
  { id: 'gpio15', name: 'GP15', number: 15, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.PWM] },
  { id: 'gpio16', name: 'GP16', number: 16, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.PWM] },
  { id: 'gpio17', name: 'GP17', number: 17, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.PWM] },
  { id: 'gpio18', name: 'GP18', number: 18, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.PWM] },
  { id: 'gpio19', name: 'GP19', number: 19, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.PWM] },
  { id: 'gpio20', name: 'GP20', number: 20, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.PWM] },
  { id: 'gpio21', name: 'GP21', number: 21, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.PWM] },
  { id: 'gpio22', name: 'GP22', number: 22, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.PWM] },
  { id: 'gpio26', name: 'GP26', number: 26, type: PinType.ANALOG, functions: [PinFunction.GPIO, PinFunction.ADC] },
  { id: 'gpio27', name: 'GP27', number: 27, type: PinType.ANALOG, functions: [PinFunction.GPIO, PinFunction.ADC] },
  { id: 'gpio28', name: 'GP28', number: 28, type: PinType.ANALOG, functions: [PinFunction.GPIO, PinFunction.ADC] },
  
  // 电源引脚
  { id: 'vcc', name: 'VCC', number: -1, type: PinType.POWER, functions: [PinFunction.VCC], voltage: 3.3 },
  { id: 'gnd', name: 'GND', number: -2, type: PinType.GROUND, functions: [PinFunction.GND] },
  { id: '3v3', name: '3.3V', number: -3, type: PinType.POWER, functions: [PinFunction.VCC], voltage: 3.3 },
  { id: '5v', name: '5V', number: -4, type: PinType.POWER, functions: [PinFunction.VCC], voltage: 5.0 },
  { id: 'vsys', name: 'VSYS', number: -5, type: PinType.POWER, functions: [PinFunction.VCC], voltage: 5.0 },
  
  // 特殊功能引脚
  { id: 'run', name: 'RUN', number: -6, type: PinType.DIGITAL, functions: [PinFunction.RESET] },
  { id: 'adc_vref', name: 'ADC_VREF', number: -7, type: PinType.ANALOG, functions: [PinFunction.ADC] },
]
