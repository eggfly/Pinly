/**
 * 核心抽象类型定义
 * 完全解耦，不包含任何特定芯片的逻辑
 */

// ==================== 信号类型 ====================

/**
 * 通信总线类型
 */
export type BusType = 'i2c' | 'spi' | 'uart' | 'qspi' | 'can' | 'usb';

/**
 * 通信信号类型
 */
export type BusSignal = 
  | 'SDA' | 'SCL'           // I2C
  | 'MOSI' | 'MISO' | 'SCK' | 'SS' | 'CS'  // SPI
  | 'TX' | 'RX'              // UART
  | 'CLK' | 'D0' | 'D1' | 'D2' | 'D3' | 'CMD'  // QSPI
  | 'CAN_TX' | 'CAN_RX'      // CAN
  | 'D+' | 'D-' | 'VBUS'     // USB
  | string;                  // 其他自定义信号

/**
 * 引脚信号信息 - 参考 wokwi 设计
 */
export type PinSignalInfo =
  | {
      type: 'i2c';
      signal: 'SDA' | 'SCL';
      bus?: number;
    }
  | {
      type: 'spi';
      signal: 'SCK' | 'MOSI' | 'MISO' | 'SS' | 'CS';
      bus?: number;
      // RP2040 使用 RX/TX 命名，但实际是 SPI 信号
      _originalSignal?: string;
    }
  | {
      type: 'uart';
      signal: 'RX' | 'TX';
      bus?: number;
    }
  | {
      type: 'qspi';
      signal: 'CLK' | 'CS' | 'D0' | 'D1' | 'D2' | 'D3' | 'CMD';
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
      unit?: 'adc1' | 'adc2';  // ESP32 特有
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
    }
  | {
      type: 'rtc';
      rtcGpio?: number;
    }
  | {
      type: 'strapping';
      function?: string;
    };

// ==================== 引脚能力/约束 ====================

/**
 * IO 驱动类型
 */
export enum IODriveType {
  PUSH_PULL = 'push-pull',
  OPEN_DRAIN = 'open-drain',
  OPEN_SOURCE = 'open-source',
}

/**
 * IO 上拉下拉类型
 */
export enum IOPullType {
  NONE = 'none',
  INTERNAL_PULLUP = 'internal-pullup',
  INTERNAL_PULLDOWN = 'internal-pulldown',
  EXTERNAL_PULLUP = 'external-pullup',
  EXTERNAL_PULLDOWN = 'external-pulldown',
}

/**
 * 引脚方向限制
 */
export enum PinDirection {
  INPUT_ONLY = 'input-only',
  OUTPUT_ONLY = 'output-only',
  BIDIRECTIONAL = 'bidirectional',
}

/**
 * 引脚启动行为
 */
export interface PinBootBehavior {
  /** 启动时是否为高电平 */
  highAtBoot?: boolean;
  /** 启动时是否输出 PWM */
  pwmAtBoot?: boolean;
  /** 启动时的特殊行为描述 */
  description?: string;
}

/**
 * 引脚约束和限制
 */
export interface PinConstraints {
  /** 是否为 Strapping Pin（启动配置引脚） */
  isStrappingPin?: boolean;
  /** Strapping 功能描述 */
  strappingFunction?: string;
  /** 是否为输入专用引脚 */
  inputOnly?: boolean;
  /** 是否为输出专用引脚 */
  outputOnly?: boolean;
  /** 是否连接到 Flash/PSRAM（不应使用） */
  connectedToFlash?: boolean;
  /** 启动行为 */
  bootBehavior?: PinBootBehavior;
  /** 最大电流（mA） */
  maxCurrent?: number;
  /** 电压范围 */
  voltageRange?: {
    min: number;
    max: number;
    nominal?: number;
  };
  /** 限制说明 */
  restrictions?: string[];
  /** 警告信息 */
  warnings?: string[];
}

// ==================== 引脚定义 ====================

/**
 * 引脚位置信息（用于可视化）
 */
export interface PinPosition {
  /** 引脚所在边 */
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** 在该边的索引 */
  index?: number;
  /** SVG 坐标 x */
  x?: number;
  /** SVG 坐标 y */
  y?: number;
  /** 物理引脚编号（开发板上的引脚编号，如 Pico 的 1-40） */
  physicalPinNumber?: number;
}

/**
 * 通用引脚定义接口
 * 参考 wokwi 的 ElementPin 设计，但更加通用
 */
export interface PinDefinition {
  /** 引脚唯一标识 */
  id: string;
  
  /** 引脚名称（显示用） */
  name: string;
  
  /** 引脚编号（GPIO 编号等，可选） */
  number?: number;
  
  /** 引脚信号信息列表 */
  signals: PinSignalInfo[];
  
  /** 引脚描述 */
  description?: string;
  
  /** 引脚位置信息（用于可视化） */
  position?: PinPosition;
  
  /** 引脚约束和限制 */
  constraints?: PinConstraints;
  
  /** 默认驱动类型 */
  defaultDriveType?: IODriveType;
  
  /** 默认上拉下拉类型 */
  defaultPullType?: IOPullType;
  
  /** ADC 通道号（如果有） */
  adcChannel?: number;
  
  /** DAC 通道号（如果有） */
  dacChannel?: number;
  
  /** Touch 通道号（如果有） */
  touchChannel?: number;
  
  /** PWM 通道号（如果有） */
  pwmChannel?: number;
  
  /** RTC GPIO 编号（如果有） */
  rtcGpio?: number;
}

// ==================== 芯片抽象接口 ====================

/**
 * 设备类型：芯片或开发板
 */
export enum DeviceType {
  CHIP = 'chip',      // 裸芯片（按封装排列）
  BOARD = 'board',    // 开发板（按物理引脚排列）
}

/**
 * 芯片/开发板元数据
 */
export interface ChipMetadata {
  /** 设备唯一标识 */
  id: string;
  
  /** 设备名称 */
  name: string;
  
  /** 设备类型：芯片或开发板 */
  deviceType: DeviceType;
  
  /** 芯片系列（如 'esp32', 'rp2040'） */
  family: string;
  
  /** 芯片型号（如 'esp32-wroom-32', 'esp32-s3'） */
  model: string;
  
  /** 如果是开发板，对应的芯片 ID */
  chipId?: string;
  
  /** 如果是开发板，开发板型号（如 'devkitc-1', 'pico'） */
  boardModel?: string;
  
  /** 设备描述 */
  description?: string;
  
  /** 图片 URL（用于可视化） */
  imageUrl?: string;
  
  /** 芯片规格 */
  specifications?: {
    /** 工作电压 */
    voltage?: {
      min: number;
      max: number;
      nominal: number;
    };
    /** 最大电流 */
    current?: {
      max: number;
      perGpio?: number;
    };
    /** 工作频率 */
    frequency?: {
      max: number;
    };
    /** 支持的通信接口数量 */
    interfaces?: {
      i2c?: number;
      spi?: number;
      uart?: number;
      pwm?: number;
      adc?: number;
      dac?: number;
    };
  };
  
  /** 芯片特性列表 */
  features?: string[];
}

/**
 * 芯片抽象接口
 * 所有芯片实现都必须实现此接口
 */
export interface IChip {
  /** 获取芯片元数据 */
  getMetadata(): ChipMetadata;
  
  /** 获取所有引脚定义 */
  getPins(): PinDefinition[];
  
  /** 根据 ID 获取引脚 */
  getPinById(pinId: string): PinDefinition | undefined;
  
  /** 根据编号获取引脚 */
  getPinByNumber(number: number): PinDefinition | undefined;
  
  /** 获取支持指定信号类型的引脚 */
  getPinsBySignal(signalType: PinSignalInfo['type']): PinDefinition[];
  
  /** 获取支持指定功能的引脚 */
  getPinsByFunction(functionName: string): PinDefinition[];
  
  /** 验证引脚分配是否有效 */
  validatePinAllocation(pinId: string, functionName: string): {
    valid: boolean;
    reason?: string;
  };
  
  /** 获取芯片特定的设计规则检查器 */
  getDesignRulesChecker?(): IDesignRulesChecker | undefined;
}

/**
 * 设计规则检查器接口
 * 用于检查芯片特定的设计规则
 */
export interface IDesignRulesChecker {
  /** 检查引脚分配是否符合设计规则 */
  checkRules(
    allocations: PinAllocation[],
    chip: IChip
  ): DesignRuleViolation[];
}

/**
 * 设计规则违反信息
 */
export interface DesignRuleViolation {
  /** 违反类型 */
  type: 'strapping' | 'flash' | 'boot' | 'electrical' | 'functional' | 'other';
  
  /** 严重程度 */
  severity: 'low' | 'medium' | 'high' | 'critical';
  
  /** 违反消息 */
  message: string;
  
  /** 相关引脚 ID */
  pinIds: string[];
  
  /** 建议 */
  suggestion?: string;
}

// ==================== 引脚分配 ====================

/**
 * 引脚分配
 */
export interface PinAllocation {
  /** 引脚 ID */
  pinId: string;
  
  /** 分配的功能名称 */
  functionName: string;
  
  /** 自定义名称（用户定义的外设名称，如 I2C_SDA, I2C_SCL） */
  customName?: string;
  
  /** GPIO Matrix 功能（选择的信号，如 I2C0 SDA） */
  gpioMatrixFunction?: PinSignalInfo;
  
  /** 备注 */
  notes?: string;
  
  /** 额外配置（芯片特定） */
  config?: Record<string, any>;
}

// ==================== 辅助函数类型 ====================

/**
 * 信号创建辅助函数类型
 */
export type SignalFactory = {
  i2c: (signal: 'SDA' | 'SCL', bus?: number) => PinSignalInfo;
  spi: (signal: 'SCK' | 'MOSI' | 'MISO' | 'SS' | 'CS', bus?: number) => PinSignalInfo;
  uart: (signal: 'RX' | 'TX', bus?: number) => PinSignalInfo;
  qspi: (signal: 'CLK' | 'CS' | 'D0' | 'D1' | 'D2' | 'D3' | 'CMD', bus?: number) => PinSignalInfo;
  power: (signal: 'GND' | 'VCC', voltage?: number) => PinSignalInfo;
  pwm: (channel?: number) => PinSignalInfo;
  adc: (channel?: number, unit?: 'adc1' | 'adc2') => PinSignalInfo;
  dac: (channel?: number) => PinSignalInfo;
  touch: (channel?: number) => PinSignalInfo;
  gpio: () => PinSignalInfo;
  rtc: (rtcGpio: number) => PinSignalInfo;
  strapping: (functionName?: string) => PinSignalInfo;
};

