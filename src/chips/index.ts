/**
 * 芯片和开发板实现导出和自动注册
 * 使用 import.meta.glob 自动扫描并注册所有芯片
 */

import { registerChip, chipRegistry } from '../core/registry';
import type { IChip } from '../core/types';

// 自动扫描并注册所有芯片文件
// 匹配所有芯片和开发板文件：*-chip.ts 和 *-board.ts
// @ts-ignore - Vite 的 import.meta.glob 在 TypeScript 中需要类型声明
const chipModules = import.meta.glob('./**/*-chip.ts', { eager: true });
// @ts-ignore
const boardModules = import.meta.glob('./**/*-board.ts', { eager: true });

// 合并所有模块
const allModules = { ...chipModules, ...boardModules };

// 自动注册所有芯片
Object.entries(allModules).forEach(([path, module]) => {
  // 从模块中提取所有导出的类
  const exports = module as Record<string, any>;
  
  Object.entries(exports).forEach(([exportName, exportValue]) => {
    // 只处理类，且类名以 Chip 或 Board 结尾
    if (
      typeof exportValue === 'function' &&
      exportValue.prototype &&
      (exportName.endsWith('Chip') || exportName.endsWith('Board'))
    ) {
      try {
        // 创建临时实例以获取 metadata
        const instance = new exportValue() as IChip;
        const metadata = instance.getMetadata();
        
        if (metadata && metadata.id) {
          // 检查是否已注册，避免重复
          if (!chipRegistry.hasChip(metadata.id)) {
            // 使用 metadata.id 作为注册 ID
            registerChip(metadata.id, () => new exportValue());
            console.log(`[AutoRegister] 已自动注册芯片: ${metadata.id} (${exportName})`);
          } else {
            console.log(`[AutoRegister] 芯片 ${metadata.id} 已存在，跳过注册`);
          }
        }
      } catch (error) {
        console.warn(`[AutoRegister] 无法注册 ${exportName} from ${path}:`, error);
      }
    }
  });
});
