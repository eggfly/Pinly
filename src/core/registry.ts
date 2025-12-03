/**
 * 芯片注册表
 * 管理所有芯片实现，提供工厂方法
 */

import { IChip, ChipMetadata } from './types';

/**
 * 芯片注册表
 */
class ChipRegistry {
  private chips: Map<string, () => IChip> = new Map();
  private metadataCache: Map<string, ChipMetadata> = new Map();

  /**
   * 注册芯片
   * @param chipId 芯片唯一标识
   * @param factory 芯片工厂函数（延迟加载）
   */
  register(chipId: string, factory: () => IChip, metadata?: ChipMetadata): void {
    this.chips.set(chipId, factory);
    if (metadata) {
      this.metadataCache.set(chipId, metadata);
    }
  }

  /**
   * 获取芯片实例
   */
  getChip(chipId: string): IChip | undefined {
    const factory = this.chips.get(chipId);
    if (!factory) {
      return undefined;
    }
    return factory();
  }

  /**
   * 获取芯片元数据
   */
  getMetadata(chipId: string): ChipMetadata | undefined {
    // 先从缓存获取
    if (this.metadataCache.has(chipId)) {
      return this.metadataCache.get(chipId);
    }
    
    // 如果缓存没有，创建实例获取
    const chip = this.getChip(chipId);
    if (chip) {
      const metadata = chip.getMetadata();
      this.metadataCache.set(chipId, metadata);
      return metadata;
    }
    
    return undefined;
  }

  /**
   * 获取所有已注册的芯片 ID
   */
  getRegisteredChipIds(): string[] {
    return Array.from(this.chips.keys());
  }

  /**
   * 获取所有芯片的元数据
   */
  getAllMetadata(): ChipMetadata[] {
    return this.getRegisteredChipIds()
      .map(id => this.getMetadata(id))
      .filter((m): m is ChipMetadata => m !== undefined);
  }

  /**
   * 检查芯片是否已注册
   */
  hasChip(chipId: string): boolean {
    return this.chips.has(chipId);
  }

  /**
   * 清除所有注册
   */
  clear(): void {
    this.chips.clear();
    this.metadataCache.clear();
  }
}

// 导出单例
export const chipRegistry = new ChipRegistry();

/**
 * 便捷函数：注册芯片
 */
export function registerChip(chipId: string, factory: () => IChip, metadata?: ChipMetadata): void {
  chipRegistry.register(chipId, factory, metadata);
}

/**
 * 便捷函数：获取芯片
 */
export function getChip(chipId: string): IChip | undefined {
  return chipRegistry.getChip(chipId);
}

/**
 * 便捷函数：获取芯片元数据
 */
export function getChipMetadata(chipId: string): ChipMetadata | undefined {
  return chipRegistry.getMetadata(chipId);
}

/**
 * 便捷函数：获取所有芯片元数据
 */
export function getAllChipMetadata(): ChipMetadata[] {
  return chipRegistry.getAllMetadata();
}

