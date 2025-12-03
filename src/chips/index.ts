/**
 * 芯片和开发板实现导出和注册
 */

import { registerChip } from '../core/registry';
import { ESP32Chip } from './esp32/esp32-chip';
import { ESP32DevKitCBoard } from './esp32/esp32-devkitc-board';
import { ESP32S3ChipComplete } from './esp32-s3/esp32-s3-chip-complete';
import { ESP32S3DevKitCBoard } from './esp32-s3/esp32-s3-devkitc-board';
import { RP2040Chip } from './rp2040/rp2040-chip';
import { RP2040PicoBoard } from './rp2040/rp2040-pico-board';

// ========== 注册芯片（Chip）==========
// 芯片定义：按芯片封装顺序排列的引脚

registerChip('esp32-chip', () => new ESP32Chip());
registerChip('esp32-s3-chip', () => new ESP32S3ChipComplete());
registerChip('rp2040-chip', () => new RP2040Chip());

// ========== 注册开发板（Board）==========
// 开发板定义：按开发板物理引脚顺序排列的引脚

registerChip('esp32-devkitc', () => new ESP32DevKitCBoard());
registerChip('esp32-s3-devkitc', () => new ESP32S3DevKitCBoard());
registerChip('rp2040-pico', () => new RP2040PicoBoard());

// ========== 兼容性别名 ==========
// 为了向后兼容，保留旧的 ID
registerChip('esp32', () => new ESP32Chip());
registerChip('esp32-s3', () => new ESP32S3ChipComplete());
registerChip('rp2040', () => new RP2040Chip());

// 导出芯片类（供高级用法）
export { ESP32Chip } from './esp32/esp32-chip';
export { ESP32DevKitCBoard } from './esp32/esp32-devkitc-board';
export { ESP32S3ChipComplete } from './esp32-s3/esp32-s3-chip-complete';
export { ESP32S3DevKitCBoard } from './esp32-s3/esp32-s3-devkitc-board';
export { RP2040Chip } from './rp2040/rp2040-chip';
export { RP2040PicoBoard } from './rp2040/rp2040-pico-board';

