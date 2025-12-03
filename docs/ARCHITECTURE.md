# uPinly 架构设计文档

## 概述

uPinly 采用完全解耦的抽象架构设计，应用层不包含任何特定芯片的逻辑。所有芯片相关的逻辑都封装在芯片实现层，通过统一的抽象接口与业务逻辑交互。

## 架构层次

```
┌─────────────────────────────────────────┐
│         应用层 (Components)             │
│  - PinAllocator                         │
│  - ConflictChecker                      │
│  - InteractivePinAllocator             │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         服务层 (Services)                │
│  - ConflictDetector (通用冲突检测)       │
│  - PinAllocationService (未来)          │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         核心抽象层 (Core)                │
│  - IChip (芯片接口)                     │
│  - PinDefinition (引脚定义)             │
│  - Registry (芯片注册表)                │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         芯片实现层 (Chips)               │
│  - ESP32Chip                            │
│  - ESP32S3Chip                          │
│  - RP2040Chip                           │
└─────────────────────────────────────────┘
```

## 核心设计原则

### 1. 依赖倒置原则 (DIP)

- 应用层依赖抽象接口 (`IChip`)，而不是具体实现
- 所有芯片实现都实现相同的接口
- 业务逻辑通过接口与芯片交互

### 2. 单一职责原则 (SRP)

- **核心抽象层**: 定义接口和类型
- **芯片实现层**: 实现特定芯片的逻辑
- **服务层**: 提供通用业务逻辑
- **应用层**: 处理用户交互

### 3. 开闭原则 (OCP)

- 对扩展开放：可以轻松添加新芯片
- 对修改封闭：添加新芯片不需要修改现有代码

## 核心抽象层 (`src/core/`)

### 类型定义 (`types.ts`)

#### IChip 接口

```typescript
interface IChip {
  getMetadata(): ChipMetadata;
  getPins(): PinDefinition[];
  getPinById(pinId: string): PinDefinition | undefined;
  validatePinAllocation(pinId: string, functionName: string): ValidationResult;
  getDesignRulesChecker?(): IDesignRulesChecker;
}
```

#### PinDefinition

统一的引脚定义接口，包含：
- 基本信息：id, name, number
- 信号信息：signals (PinSignalInfo[])
- 约束信息：constraints (PinConstraints)
- 位置信息：position (用于可视化)

#### PinSignalInfo

参考 wokwi-elements 的设计，支持：
- I2C, SPI, UART, QSPI
- Power (GND, VCC)
- ADC, DAC, PWM
- Touch, GPIO, RTC
- Strapping

### 芯片注册表 (`registry.ts`)

- 使用工厂模式管理芯片
- 支持延迟加载
- 提供便捷的查询方法

### 信号辅助函数 (`signals.ts`)

提供类型安全的信号创建函数：
- `i2c(signal, bus)`
- `spi(signal, bus)`
- `uart(signal, bus)`
- `adc(channel, unit)`
- `dac(channel)`
- `pwm(channel)`
- `power(signal, voltage)`
- 等等

## 芯片实现层 (`src/chips/`)

### ESP32 实现

- 参考 ESP32 Pinout Reference 文档
- 实现所有 GPIO 引脚定义
- 包含 Strapping Pin 检查
- 包含 Flash 连接检查
- 包含输入专用引脚检查

### ESP32-S3 实现

- 参考 ESP32-S3 技术参考手册
- 45 个可编程 GPIO
- QSPI Flash/PSRAM 引脚检查
- I2C Open-Drain 要求检查
- Strapping Pin 详细规则

### RP2040 实现

- Raspberry Pi Pico 2040
- 30 个 GPIO
- ADC 引脚范围检查
- 多路复用功能支持

## 服务层 (`src/services/`)

### ConflictDetector

通用冲突检测服务，不依赖任何特定芯片：

1. **引脚冲突检测**: 同一引脚被分配多次
2. **功能冲突检测**: 功能组合不合理（如 UART 需要 TX/RX 成对）
3. **电气冲突检测**: 电压、电流等电气特性冲突
4. **设计规则检测**: 调用芯片特定的设计规则检查器

## 使用流程

### 1. 初始化芯片

```typescript
import '@/chips'; // 注册所有芯片
import { getChip } from '@/core/registry';

const chip = getChip('esp32');
```

### 2. 查询引脚

```typescript
// 获取所有引脚
const pins = chip.getPins();

// 获取 I2C 引脚
const i2cPins = chip.getPinsBySignal('i2c');

// 获取特定引脚
const pin = chip.getPinById('gpio21');
```

### 3. 验证分配

```typescript
const result = chip.validatePinAllocation('gpio21', 'i2c');
if (!result.valid) {
  console.error(result.reason);
}
```

### 4. 检测冲突

```typescript
import { conflictDetector } from '@/services/conflict-detector';

const allocations: PinAllocation[] = [
  { pinId: 'gpio21', functionName: 'i2c' },
  { pinId: 'gpio22', functionName: 'i2c' },
];

const result = conflictDetector.detectAll(allocations, chip);
```

## 扩展新芯片

### 步骤 1: 创建芯片实现

```typescript
// src/chips/my-chip/my-chip.ts
import { BaseChip } from '../../core/base-chip';
import { ChipMetadata, PinDefinition } from '../../core/types';

export class MyChip extends BaseChip {
  constructor() {
    const metadata: ChipMetadata = { /* ... */ };
    const pins: PinDefinition[] = [ /* ... */ ];
    super(metadata, pins);
  }
}
```

### 步骤 2: 注册芯片

```typescript
// src/chips/index.ts
import { registerChip } from '../core/registry';
import { MyChip } from './my-chip/my-chip';

registerChip('my-chip', () => new MyChip());
```

### 步骤 3: 使用芯片

```typescript
const chip = getChip('my-chip');
```

## 优势

1. **完全解耦**: 应用层不包含任何芯片特定逻辑
2. **易于扩展**: 添加新芯片只需实现接口
3. **类型安全**: TypeScript 提供完整的类型支持
4. **可测试**: 可以轻松创建模拟芯片进行测试
5. **可维护**: 芯片逻辑集中管理，易于维护

## 参考

- [wokwi-elements 架构设计](../wokwi-elements/README.md)
- [ESP32 Pinout Reference](./ESP32%20Pinout%20Reference:%20Which%20GPIO%20pins%20should%20you%20use?.md)
- SOLID 设计原则

