// 引脚类型枚举
export enum PinType {
  DIGITAL = 'digital',
  ANALOG = 'analog',
  POWER = 'power',
  GROUND = 'ground',
  COMMUNICATION = 'communication',
  RESERVED = 'reserved',
}

// 引脚功能枚举
export enum PinFunction {
  GPIO = 'gpio',
  ADC = 'adc',
  DAC = 'dac',
  PWM = 'pwm',
  UART = 'uart',
  SPI = 'spi',
  I2C = 'i2c',
  CAN = 'can',
  USB = 'usb',
  CLOCK = 'clock',
  RESET = 'reset',
  BOOT = 'boot',
  VCC = 'vcc',
  GND = 'gnd',
  TOUCH = 'touch',
}

// 微控制器类型
export enum MCUType {
  ESP32 = 'esp32',
  ESP32_S3 = 'esp32-s3',
  PICO2040 = 'pico2040',
  STM32 = 'stm32',
}

// IO 驱动类型
export enum IODriveType {
  PUSH_PULL = 'push-pull',
  OPEN_DRAIN = 'open-drain',
}

// IO 上拉下拉类型
export enum IOPullType {
  NONE = 'none',
  INTERNAL_PULLUP = 'internal-pullup',
  INTERNAL_PULLDOWN = 'internal-pulldown',
  EXTERNAL_PULLUP = 'external-pullup',
  EXTERNAL_PULLDOWN = 'external-pulldown',
}

// 通信总线编号信息
export interface BusInfo {
  type: 'i2c' | 'spi' | 'uart' | 'qspi'
  busNumber: number
  signal?: string // 如 'SDA', 'SCL', 'MOSI', 'MISO' 等
}

// 引脚定义接口
export interface PinDefinition {
  id: string
  name: string
  number: number
  type: PinType
  functions: PinFunction[]
  voltage?: number
  current?: number
  description?: string
  restrictions?: string[]
  alternative?: string[]
  // ESP32-S3 特有属性
  isStrappingPin?: boolean // 是否为 Strapping Pin
  strappingFunction?: string // Strapping 功能描述
  driveType?: IODriveType // 驱动类型
  pullType?: IOPullType // 上拉下拉类型
  busInfo?: BusInfo // 通信总线信息（I2C #几, SPI #几等）
  adcChannel?: number // ADC 通道号
  dacChannel?: number // DAC 通道号
  touchChannel?: number // Touch 通道号
  // QFN 封装位置信息
  qfnPosition?: {
    side: 'top' | 'right' | 'bottom' | 'left' // 引脚所在边
    index: number // 在该边的索引
    x?: number // SVG 坐标
    y?: number // SVG 坐标
  }
}

// 微控制器定义接口
export interface MCUDefinition {
  id: string
  name: string
  type: MCUType
  pins: PinDefinition[]
  specifications: {
    voltage: {
      min: number
      max: number
      nominal: number
    }
    current: {
      max: number
    }
    frequency: {
      max: number
    }
  }
  features: string[]
  description: string
}

// 引脚分配接口
export interface PinAllocation {
  pinId: string
  pinFunction: PinFunction  // 保留用于向后兼容
  functionName?: string     // 新字段，对应 core/types 中的 functionName
  customName?: string
  gpioMatrixFunction?: any  // GPIO Matrix 功能（PinSignalInfo 类型）
  notes?: string
}

// 冲突类型
export enum ConflictType {
  PIN_CONFLICT = 'pin_conflict',
  FUNCTION_CONFLICT = 'function_conflict',
  VOLTAGE_CONFLICT = 'voltage_conflict',
  CURRENT_CONFLICT = 'current_conflict',
  ELECTRICAL_CONFLICT = 'electrical_conflict',
}

// 冲突信息接口
export interface ConflictInfo {
  type: ConflictType
  severity: 'low' | 'medium' | 'high' | 'critical'
  message: string
  pins: string[]
  suggestion?: string
}

// 项目配置接口
export interface ProjectConfig {
  id: string
  name: string
  mcu: MCUType
  allocations: PinAllocation[]
  conflicts: ConflictInfo[]
  createdAt: Date
  updatedAt: Date
}

// 组件Props类型
export interface PinCardProps {
  pin: PinDefinition
  allocation?: PinAllocation
  conflicts: ConflictInfo[]
  onSelect: (pinId: string) => void
  onAllocate: (pinId: string, pinFunction: PinFunction) => void
  selected?: boolean
}

export interface PinAllocatorProps {
  mcu: MCUType
  onMCUChange: (mcu: MCUType) => void
}

export interface ConflictCheckerProps {
  allocations: PinAllocation[]
  conflicts: ConflictInfo[]
  onResolve: (conflictId: string) => void
}
