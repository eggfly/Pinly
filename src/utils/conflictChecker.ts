import { PinAllocation, ConflictInfo, ConflictType, PinDefinition, MCUType } from '@/types'
import { ESP32_PINS } from '@/data/esp32/pins'
import { ESP32_S3_PINS } from '@/data/esp32-s3/pins'
import { PICO2040_PINS } from '@/data/pico2040/pins'
import { STM32_PINS } from '@/data/stm32/pins'
import { MCU51_PINS } from '@/data/mcu51/pins'
import i18n from '@/i18n/config'

// 获取微控制器的引脚定义
export function getMCUPins(mcu: MCUType): PinDefinition[] {
  switch (mcu) {
    case MCUType.ESP32:
      return ESP32_PINS
    case MCUType.ESP32_S3:
      return ESP32_S3_PINS
    case MCUType.PICO2040:
      return PICO2040_PINS
    case MCUType.STM32:
      return STM32_PINS
    case MCUType.MCU51:
      return MCU51_PINS
    default:
      return []
  }
}

// 检查引脚冲突
export function checkPinConflicts(allocations: PinAllocation[], mcu: MCUType): ConflictInfo[] {
  const conflicts: ConflictInfo[] = []
  const pins = getMCUPins(mcu)
  
  // 检查重复分配
  const pinUsage = new Map<string, PinAllocation[]>()
  allocations.forEach(allocation => {
    if (!pinUsage.has(allocation.pinId)) {
      pinUsage.set(allocation.pinId, [])
    }
    pinUsage.get(allocation.pinId)!.push(allocation)
  })
  
  // 检查同一引脚的多重分配
  pinUsage.forEach((allocations, pinId) => {
    if (allocations.length > 1) {
      const pin = pins.find((p: any) => p.id === pinId)
      conflicts.push({
        type: ConflictType.PIN_CONFLICT,
        severity: 'high',
        message: `引脚 ${pin?.name || pinId} 被分配了多个功能`,
        pins: [pinId],
        suggestion: '每个引脚只能分配一个功能，请选择合适的功能或使用其他引脚'
      })
    }
  })
  
  return conflicts
}

// 检查功能冲突
export function checkFunctionConflicts(allocations: PinAllocation[], mcu: MCUType): ConflictInfo[] {
  const conflicts: ConflictInfo[] = []
  
  // 检查不兼容的功能组合
  const functionGroups = new Map<string, PinAllocation[]>()
  allocations.forEach(allocation => {
    if (!functionGroups.has(allocation.pinFunction)) {
      functionGroups.set(allocation.pinFunction, [])
    }
    functionGroups.get(allocation.pinFunction)!.push(allocation)
  })
  
  // 检查UART冲突
  const uartAllocations = functionGroups.get('uart') || []
  if (uartAllocations.length > 2) {
    conflicts.push({
      type: ConflictType.FUNCTION_CONFLICT,
      severity: 'medium',
      message: 'UART功能需要成对使用，当前分配了过多UART引脚',
      pins: uartAllocations.map(a => a.pinId),
      suggestion: 'UART需要TX和RX两个引脚，请检查分配'
    })
  }
  
  // 检查I2C冲突
  const i2cAllocations = functionGroups.get('i2c') || []
  if (i2cAllocations.length > 2) {
    conflicts.push({
      type: ConflictType.FUNCTION_CONFLICT,
      severity: 'medium',
      message: 'I2C功能需要SDA和SCL两个引脚',
      pins: i2cAllocations.map(a => a.pinId),
      suggestion: 'I2C需要SDA和SCL两个引脚，请检查分配'
    })
  }
  
  // 检查SPI冲突
  const spiAllocations = functionGroups.get('spi') || []
  if (spiAllocations.length > 4) {
    conflicts.push({
      type: ConflictType.FUNCTION_CONFLICT,
      severity: 'medium',
      message: 'SPI功能需要MISO、MOSI、SCK和CS四个引脚',
      pins: spiAllocations.map(a => a.pinId),
      suggestion: 'SPI需要MISO、MOSI、SCK和CS四个引脚，请检查分配'
    })
  }
  
  return conflicts
}

// 检查电气特性冲突
export function checkElectricalConflicts(allocations: PinAllocation[], mcu: MCUType): ConflictInfo[] {
  const conflicts: ConflictInfo[] = []
  const pins = getMCUPins(mcu)
  
  allocations.forEach(allocation => {
    const pin = pins.find(p => p.id === allocation.pinId)
    if (!pin) return
    
    // 检查电压兼容性
    if (pin.voltage && allocation.pinFunction === 'vcc') {
      if (pin.voltage < 3.0 || pin.voltage > 5.5) {
        conflicts.push({
          type: ConflictType.VOLTAGE_CONFLICT,
          severity: 'high',
          message: `引脚 ${pin.name} 的电压 ${pin.voltage}V 可能不兼容`,
          pins: [pin.id],
          suggestion: '请检查电压兼容性'
        })
      }
    }
    
    // 检查电流限制
    if (pin.current && pin.current < 20) {
      conflicts.push({
        type: ConflictType.CURRENT_CONFLICT,
        severity: 'medium',
        message: `引脚 ${pin.name} 的电流限制较低 (${pin.current}mA)`,
        pins: [pin.id],
        suggestion: '请检查电流需求是否超过引脚限制'
      })
    }
  })
  
  return conflicts
}

// ESP32-S3 特定的设计规则检查
export function checkESP32S3DesignRules(allocations: PinAllocation[], mcu: MCUType): ConflictInfo[] {
  const conflicts: ConflictInfo[] = []
  
  if (mcu !== MCUType.ESP32_S3) {
    return conflicts
  }
  
  const pins = getMCUPins(mcu)
  
  allocations.forEach(allocation => {
    const pin = pins.find(p => p.id === allocation.pinId)
    if (!pin) return
    
    // 检查 Strapping Pin 规则
    if (pin.isStrappingPin) {
      // GPIO0 是 SPI boot pin，外部下拉会导致无法进入 BOOT 模式
      if (pin.number === 0) {
        // 检查是否分配了外部下拉
        if (pin.pullType === 'external-pulldown' || allocation.notes?.includes('外部下拉')) {
          conflicts.push({
            type: ConflictType.ELECTRICAL_CONFLICT,
            severity: 'critical',
            message: i18n.t('rules.strappingPinCritical', { 
              pin: pin.name, 
              function: 'SPI boot pin',
              restriction: i18n.t('rules.gpio0BootMode')
            }),
            pins: [pin.id],
            suggestion: i18n.t('rules.gpio0Suggestion')
          })
        }
      }
      
      // 其他 Strapping Pin 的检查
      if (pin.strappingFunction) {
        conflicts.push({
          type: ConflictType.ELECTRICAL_CONFLICT,
          severity: 'high',
          message: i18n.t('rules.strappingPinWarning', { 
            pin: pin.name, 
            function: pin.strappingFunction 
          }),
          pins: [pin.id],
          suggestion: pin.strappingFunction
        })
      }
    }
    
    // 检查 I2C 引脚必须使用 Open-Drain
    if (pin.busInfo?.type === 'i2c' && pin.driveType !== 'open-drain') {
      conflicts.push({
        type: ConflictType.ELECTRICAL_CONFLICT,
        severity: 'high',
        message: i18n.t('rules.i2cOpenDrain', { pin: pin.name }),
        pins: [pin.id],
        suggestion: i18n.t('rules.i2cSuggestion')
      })
    }
    
    // 检查 QSPI 引脚（通常用于 Flash/PSRAM，不应随意分配）
    if (pin.busInfo?.type === 'qspi') {
      conflicts.push({
        type: ConflictType.FUNCTION_CONFLICT,
        severity: 'high',
        message: i18n.t('rules.qspiWarning', { pin: pin.name }),
        pins: [pin.id],
        suggestion: i18n.t('rules.qspiSuggestion')
      })
    }
  })
  
  return conflicts
}

// 主冲突检查函数
export function checkAllConflicts(allocations: PinAllocation[], mcu: MCUType): ConflictInfo[] {
  const conflicts: ConflictInfo[] = []
  
  // 检查各种类型的冲突
  conflicts.push(...checkPinConflicts(allocations, mcu))
  conflicts.push(...checkFunctionConflicts(allocations, mcu))
  conflicts.push(...checkElectricalConflicts(allocations, mcu))
  
  // ESP32-S3 特定的设计规则检查
  conflicts.push(...checkESP32S3DesignRules(allocations, mcu))
  
  return conflicts
}

// 获取冲突统计
export function getConflictStats(conflicts: ConflictInfo[]) {
  const stats = {
    total: conflicts.length,
    critical: conflicts.filter(c => c.severity === 'critical').length,
    high: conflicts.filter(c => c.severity === 'high').length,
    medium: conflicts.filter(c => c.severity === 'medium').length,
    low: conflicts.filter(c => c.severity === 'low').length,
  }
  
  return stats
}
