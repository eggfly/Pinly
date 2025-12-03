# 核心抽象框架

这是一个完全解耦的引脚分配抽象框架，应用层不包含任何特定芯片的逻辑。

## 架构设计

### 核心抽象层 (`src/core/`)

- **`types.ts`**: 定义所有核心类型和接口
  - `IChip`: 芯片抽象接口
  - `PinDefinition`: 通用引脚定义
  - `PinSignalInfo`: 引脚信号信息
  - `PinConstraints`: 引脚约束和限制

- **`signals.ts`**: 信号创建辅助函数
  - 参考 wokwi-elements 的设计
  - 提供类型安全的信号创建函数

- **`base-chip.ts`**: 芯片基类
  - 提供默认实现
  - 子类可以覆盖特定方法

- **`registry.ts`**: 芯片注册表
  - 工厂模式管理芯片
  - 延迟加载芯片实例

### 芯片实现层 (`src/chips/`)

每个芯片都有独立的实现：
- `esp32/`: ESP32 芯片实现
- `esp32-s3/`: ESP32-S3 芯片实现
- `rp2040/`: RP2040 芯片实现

### 服务层 (`src/services/`)

- **`conflict-detector.ts`**: 通用冲突检测服务
  - 完全解耦，不依赖特定芯片
  - 使用抽象接口进行检测

## 使用示例

### 1. 获取芯片

```typescript
import { getChip } from '@/core/registry';
import { getAllChipMetadata } from '@/core/registry';

// 获取芯片实例
const esp32 = getChip('esp32');
if (esp32) {
  const pins = esp32.getPins();
  const metadata = esp32.getMetadata();
}

// 获取所有芯片元数据
const allChips = getAllChipMetadata();
```

### 2. 引脚分配和验证

```typescript
import { getChip } from '@/core/registry';
import { PinAllocation } from '@/core/types';

const chip = getChip('esp32');
if (!chip) return;

// 验证引脚分配
const result = chip.validatePinAllocation('gpio21', 'i2c');
if (result.valid) {
  // 分配有效
} else {
  console.error(result.reason);
}

// 创建分配
const allocation: PinAllocation = {
  pinId: 'gpio21',
  functionName: 'i2c',
  customName: 'I2C_SDA',
};
```

### 3. 冲突检测

```typescript
import { getChip } from '@/core/registry';
import { conflictDetector } from '@/services/conflict-detector';
import { PinAllocation } from '@/core/types';

const chip = getChip('esp32');
if (!chip) return;

const allocations: PinAllocation[] = [
  { pinId: 'gpio21', functionName: 'i2c' },
  { pinId: 'gpio22', functionName: 'i2c' },
];

// 检测冲突
const result = conflictDetector.detectAll(allocations, chip);
console.log(result.stats);
console.log(result.conflicts);
```

### 4. 查询引脚

```typescript
const chip = getChip('esp32');
if (!chip) return;

// 获取所有 I2C 引脚
const i2cPins = chip.getPinsBySignal('i2c');

// 获取支持 ADC 的引脚
const adcPins = chip.getPinsByFunction('adc');

// 根据 ID 获取引脚
const pin = chip.getPinById('gpio21');

// 根据编号获取引脚
const pinByNum = chip.getPinByNumber(21);
```

## 扩展新芯片

### 1. 创建芯片实现

```typescript
// src/chips/my-chip/my-chip.ts
import { BaseChip } from '../../core/base-chip';
import { ChipMetadata, PinDefinition } from '../../core/types';
import { gpio, adc } from '../../core/signals';

export class MyChip extends BaseChip {
  constructor() {
    const metadata: ChipMetadata = {
      id: 'my-chip',
      name: 'My Chip',
      family: 'my-family',
      model: 'my-model',
    };

    const pins: PinDefinition[] = [
      {
        id: 'gpio0',
        name: 'GPIO0',
        number: 0,
        signals: [gpio(), adc(0)],
      },
      // ... 更多引脚
    ];

    super(metadata, pins);
  }
}
```

### 2. 注册芯片

```typescript
// src/chips/index.ts
import { registerChip } from '../core/registry';
import { MyChip } from './my-chip/my-chip';

registerChip('my-chip', () => new MyChip());
```

## 设计原则

1. **完全解耦**: 应用层不包含任何特定芯片的逻辑
2. **类型安全**: 使用 TypeScript 提供完整的类型支持
3. **可扩展**: 通过接口和基类轻松扩展新芯片
4. **统一接口**: 所有芯片实现相同的接口
5. **延迟加载**: 芯片实例按需创建

## 参考

- 参考 wokwi-elements 的引脚信号设计
- 参考 ESP32 Pinout Reference 文档的引脚定义
- 遵循 SOLID 原则，特别是依赖倒置原则

