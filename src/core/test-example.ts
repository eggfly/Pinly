/**
 * 框架使用示例
 * 这个文件展示了如何使用新的抽象框架
 */

import '@/chips'; // 注册所有芯片
import { getChip, getAllChipMetadata } from './registry';
import { conflictDetector } from '../services/conflict-detector';
import type { PinAllocation } from './types';

// 示例 1: 获取芯片元数据
console.log('=== 所有已注册的芯片 ===');
const allChips = getAllChipMetadata();
allChips.forEach(chip => {
  console.log(`- ${chip.name} (${chip.id}): ${chip.description}`);
});

// 示例 2: 获取芯片实例并查询引脚
console.log('\n=== ESP32 引脚查询 ===');
const esp32 = getChip('esp32');
if (esp32) {
  const metadata = esp32.getMetadata();
  console.log(`芯片: ${metadata.name}`);
  console.log(`特性: ${metadata.features?.join(', ')}`);
  
  // 获取所有引脚
  const allPins = esp32.getPins();
  console.log(`总引脚数: ${allPins.length}`);
  
  // 获取 I2C 引脚
  const i2cPins = esp32.getPinsBySignal('i2c');
  console.log(`I2C 引脚: ${i2cPins.map(p => p.name).join(', ')}`);
  
  // 获取 ADC 引脚
  const adcPins = esp32.getPinsByFunction('adc');
  console.log(`ADC 引脚数: ${adcPins.length}`);
  
  // 获取特定引脚
  const gpio21 = esp32.getPinById('gpio21');
  if (gpio21) {
    console.log(`\nGPIO21 信息:`);
    console.log(`- 名称: ${gpio21.name}`);
    console.log(`- 信号: ${gpio21.signals.map(s => s.type).join(', ')}`);
    console.log(`- 描述: ${gpio21.description}`);
  }
}

// 示例 3: 验证引脚分配
console.log('\n=== 引脚分配验证 ===');
if (esp32) {
  const result1 = esp32.validatePinAllocation('gpio21', 'i2c');
  console.log(`GPIO21 分配 I2C: ${result1.valid ? '✓ 有效' : '✗ 无效 - ' + result1.reason}`);
  
  const result2 = esp32.validatePinAllocation('gpio34', 'pwm');
  console.log(`GPIO34 分配 PWM: ${result2.valid ? '✓ 有效' : '✗ 无效 - ' + result2.reason}`);
}

// 示例 4: 冲突检测
console.log('\n=== 冲突检测 ===');
if (esp32) {
  const allocations: PinAllocation[] = [
    { pinId: 'gpio21', functionName: 'i2c', customName: 'I2C_SDA' },
    { pinId: 'gpio22', functionName: 'i2c', customName: 'I2C_SCL' },
    { pinId: 'gpio21', functionName: 'gpio', customName: 'LED' }, // 冲突：同一引脚分配两次
  ];
  
  const result = conflictDetector.detectAll(allocations, esp32);
  console.log(`检测到 ${result.stats.total} 个冲突:`);
  console.log(`- 严重: ${result.stats.critical}`);
  console.log(`- 高: ${result.stats.high}`);
  console.log(`- 中: ${result.stats.medium}`);
  console.log(`- 低: ${result.stats.low}`);
  
  result.conflicts.forEach((conflict, index) => {
    console.log(`\n冲突 ${index + 1}:`);
    console.log(`- 类型: ${conflict.type}`);
    console.log(`- 严重程度: ${conflict.severity}`);
    console.log(`- 消息: ${conflict.message}`);
    console.log(`- 相关引脚: ${conflict.pinIds.join(', ')}`);
    if (conflict.suggestion) {
      console.log(`- 建议: ${conflict.suggestion}`);
    }
  });
}

// 示例 5: ESP32-S3 特定规则检查
console.log('\n=== ESP32-S3 设计规则检查 ===');
const esp32s3 = getChip('esp32-s3');
if (esp32s3) {
  const allocations: PinAllocation[] = [
    { pinId: 'gpio0', functionName: 'gpio', customName: 'Button' }, // Strapping Pin
    { pinId: 'gpio26', functionName: 'spi', customName: 'SPI_MOSI' }, // QSPI 引脚
  ];
  
  const result = conflictDetector.detectAll(allocations, esp32s3);
  console.log(`ESP32-S3 特定冲突: ${result.stats.total}`);
  result.conflicts.forEach(conflict => {
    console.log(`- ${conflict.severity.toUpperCase()}: ${conflict.message}`);
  });
}

console.log('\n=== 测试完成 ===');

