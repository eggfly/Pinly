import { PinDefinition, PinType, PinFunction } from '@/types'

export const MCU51_PINS: PinDefinition[] = [
  // P0 端口
  { id: 'p00', name: 'P0.0', number: 0, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p01', name: 'P0.1', number: 1, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p02', name: 'P0.2', number: 2, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p03', name: 'P0.3', number: 3, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p04', name: 'P0.4', number: 4, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p05', name: 'P0.5', number: 5, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p06', name: 'P0.6', number: 6, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p07', name: 'P0.7', number: 7, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  
  // P1 端口
  { id: 'p10', name: 'P1.0', number: 8, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p11', name: 'P1.1', number: 9, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p12', name: 'P1.2', number: 10, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p13', name: 'P1.3', number: 11, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p14', name: 'P1.4', number: 12, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p15', name: 'P1.5', number: 13, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p16', name: 'P1.6', number: 14, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p17', name: 'P1.7', number: 15, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  
  // P2 端口
  { id: 'p20', name: 'P2.0', number: 16, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p21', name: 'P2.1', number: 17, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p22', name: 'P2.2', number: 18, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p23', name: 'P2.3', number: 19, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p24', name: 'P2.4', number: 20, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p25', name: 'P2.5', number: 21, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p26', name: 'P2.6', number: 22, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p27', name: 'P2.7', number: 23, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  
  // P3 端口
  { id: 'p30', name: 'P3.0', number: 24, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.UART] },
  { id: 'p31', name: 'P3.1', number: 25, type: PinType.DIGITAL, functions: [PinFunction.GPIO, PinFunction.UART] },
  { id: 'p32', name: 'P3.2', number: 26, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p33', name: 'P3.3', number: 27, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p34', name: 'P3.4', number: 28, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p35', name: 'P3.5', number: 29, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p36', name: 'P3.6', number: 30, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  { id: 'p37', name: 'P3.7', number: 31, type: PinType.DIGITAL, functions: [PinFunction.GPIO] },
  
  // 电源引脚
  { id: 'vcc', name: 'VCC', number: -1, type: PinType.POWER, functions: [PinFunction.VCC], voltage: 5.0 },
  { id: 'gnd', name: 'GND', number: -2, type: PinType.GROUND, functions: [PinFunction.GND] },
  { id: 'vdd', name: 'VDD', number: -3, type: PinType.POWER, functions: [PinFunction.VCC], voltage: 5.0 },
  { id: 'vss', name: 'VSS', number: -4, type: PinType.GROUND, functions: [PinFunction.GND] },
  
  // 特殊功能引脚
  { id: 'rst', name: 'RST', number: -5, type: PinType.DIGITAL, functions: [PinFunction.RESET] },
  { id: 'xtal1', name: 'XTAL1', number: -6, type: PinType.DIGITAL, functions: [PinFunction.CLOCK] },
  { id: 'xtal2', name: 'XTAL2', number: -7, type: PinType.DIGITAL, functions: [PinFunction.CLOCK] },
  { id: 'ea', name: 'EA', number: -8, type: PinType.DIGITAL, functions: [PinFunction.BOOT] },
  { id: 'psen', name: 'PSEN', number: -9, type: PinType.DIGITAL, functions: [PinFunction.BOOT] },
  { id: 'ale', name: 'ALE', number: -10, type: PinType.DIGITAL, functions: [PinFunction.CLOCK] },
]
