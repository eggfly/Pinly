/**
 * 芯片框架演示组件
 * 展示新抽象框架的功能
 */

import React, { useState, useEffect } from 'react';
import { Card, Select, Button, Space, Typography, List, Tag, Alert, Divider } from 'antd';
import { useTranslation } from 'react-i18next';
import { getChip, getAllChipMetadata } from '@/core/registry';
import type { ChipMetadata } from '@/core/types';
import { conflictDetector } from '@/services/conflict-detector';
import type { PinAllocation, IChip } from '@/core/types';
import { DeviceType } from '@/core/types';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

const ChipDemo: React.FC = () => {
  const { t } = useTranslation();
  const [selectedChipId, setSelectedChipId] = useState<string>('esp32-chip');
  const [chip, setChip] = useState<IChip | undefined>();
  const [allocations, setAllocations] = useState<PinAllocation[]>([]);
  const [conflicts, setConflicts] = useState<any>(null);

  // 直接使用固定的6个芯片/开发板ID，不依赖 getAllChipMetadata()
  // 这样可以避免兼容性别名和其他意外注册的芯片
  const mainChipIds = [
    'esp32-devkitc',      // 开发板
    'esp32-s3-devkitc',   // 开发板
    'rp2040-pico',        // 开发板
    'esp32-chip',         // 芯片
    'esp32-s3-chip',      // 芯片
    'rp2040-chip',        // 芯片
  ] as const;
  
  // 直接获取这6个芯片的元数据
  const mainChips = mainChipIds
    .map(id => {
      const chip = getChip(id);
      return chip ? chip.getMetadata() : null;
    })
    .filter((m): m is ChipMetadata => m !== null && !!m.deviceType);
  
  // 调试：如果数量不对，输出日志
  if (mainChips.length !== 6) {
    console.warn('期望6个芯片/开发板，实际获取到:', mainChips.length, mainChips.map(c => c.id));
    console.warn('所有注册的芯片ID:', getAllChipMetadata().map(c => c.id));
  }
  
  // 按设备类型分组并排序：先开发板，后芯片
  const sortedChips = [...mainChips].sort((a, b) => {
    if (a.deviceType === DeviceType.BOARD && b.deviceType === DeviceType.CHIP) return -1;
    if (a.deviceType === DeviceType.CHIP && b.deviceType === DeviceType.BOARD) return 1;
    return a.name.localeCompare(b.name);
  });

  // 加载芯片
  useEffect(() => {
    const loadedChip = getChip(selectedChipId);
    setChip(loadedChip);
    setAllocations([]);
    setConflicts(null);
  }, [selectedChipId]);

  // 检测冲突
  useEffect(() => {
    if (chip && allocations.length > 0) {
      const result = conflictDetector.detectAll(allocations, chip);
      setConflicts(result);
    } else {
      setConflicts(null);
    }
  }, [allocations, chip]);

  // 添加示例分配
  const addExampleAllocation = () => {
    if (!chip) return;

    const i2cPins = chip.getPinsBySignal('i2c');
    if (i2cPins.length >= 2) {
      setAllocations([
        { pinId: i2cPins[0].id, functionName: 'i2c', customName: 'I2C_SDA' },
        { pinId: i2cPins[1].id, functionName: 'i2c', customName: 'I2C_SCL' },
      ]);
    }
  };

  // 添加冲突示例
  const addConflictExample = () => {
    if (!chip) return;

    const i2cPins = chip.getPinsBySignal('i2c');
    if (i2cPins.length >= 1) {
      setAllocations([
        { pinId: i2cPins[0].id, functionName: 'i2c', customName: 'I2C_SDA' },
        { pinId: i2cPins[0].id, functionName: 'gpio', customName: 'LED' }, // 冲突：同一引脚
      ]);
    }
  };

  const clearAllocations = () => {
    setAllocations([]);
  };

  if (!chip) {
    return <div>加载中...</div>;
  }

  const metadata = chip.getMetadata();
  const allPins = chip.getPins();
  const i2cPins = chip.getPinsBySignal('i2c');
  const adcPins = chip.getPinsByFunction('adc');

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <Title level={2}>芯片抽象框架演示</Title>
      <Paragraph>
        这个演示展示了新的完全解耦的芯片抽象框架。应用层不包含任何特定芯片的逻辑。
      </Paragraph>

      <Card title={t('common.select') + ' ' + (t('deviceType.chip') + '/' + t('deviceType.board'))} style={{ marginBottom: '24px' }}>
        <Space>
          <Text strong>{t('common.select')}：</Text>
          <Select
            value={selectedChipId}
            onChange={setSelectedChipId}
            style={{ width: 300 }}
            placeholder={t('common.select')}
          >
            {sortedChips.map(c => {
              const deviceTypeLabel = c.deviceType === DeviceType.BOARD 
                ? t('deviceType.board') 
                : t('deviceType.chip');
              const deviceTypeColor = c.deviceType === DeviceType.BOARD ? 'blue' : 'green';
              
              // 根据芯片 ID 获取 i18n 翻译名称
              let displayName = c.name;
              const i18nKey = `mcu.${c.id.replace(/-/g, '')}`;
              const translatedName = t(i18nKey);
              if (translatedName !== i18nKey) {
                // 如果找到了翻译，使用翻译；否则使用原始名称
                displayName = translatedName;
              } else {
                // 如果没有翻译，使用原始名称并添加设备类型标签
                displayName = `${c.name} (${deviceTypeLabel})`;
              }
              
              return (
                <Option key={c.id} value={c.id}>
                  <Space>
                    <span>{displayName}</span>
                    <Tag color={deviceTypeColor}>
                      {deviceTypeLabel}
                    </Tag>
                  </Space>
                </Option>
              );
            })}
          </Select>
        </Space>
      </Card>

      <Card title={`${metadata.name} 信息`} style={{ marginBottom: '24px' }}>
        <List
          dataSource={[
            { label: '芯片ID', value: metadata.id },
            { label: '芯片系列', value: metadata.family },
            { label: '芯片型号', value: metadata.model },
            { label: '描述', value: metadata.description },
            { label: '总引脚数', value: allPins.length },
            { label: 'I2C 引脚数', value: i2cPins.length },
            { label: 'ADC 引脚数', value: adcPins.length },
          ]}
          renderItem={item => (
            <List.Item>
              <Text strong>{item.label}：</Text>
              <Text>{item.value}</Text>
            </List.Item>
          )}
        />

        {metadata.features && metadata.features.length > 0 && (
          <div style={{ marginTop: '16px' }}>
            <Text strong>特性：</Text>
            <div style={{ marginTop: '8px' }}>
              {metadata.features.map((feature, index) => (
                <Tag key={index} color="blue" style={{ marginBottom: '4px' }}>
                  {feature}
                </Tag>
              ))}
            </div>
          </div>
        )}
      </Card>

      <Card title="引脚查询示例" style={{ marginBottom: '24px' }}>
        <Title level={4}>I2C 引脚</Title>
        <List
          dataSource={i2cPins.slice(0, 5)}
          renderItem={pin => (
            <List.Item>
              <Space>
                <Tag color="green">{pin.name}</Tag>
                <Text>{pin.description || '无描述'}</Text>
                <Text type="secondary">
                  信号: {pin.signals.map(s => s.type).join(', ')}
                </Text>
              </Space>
            </List.Item>
          )}
        />
      </Card>

      <Card title="引脚分配和冲突检测" style={{ marginBottom: '24px' }}>
        <Space style={{ marginBottom: '16px' }}>
          <Button type="primary" onClick={addExampleAllocation}>
            添加 I2C 分配示例
          </Button>
          <Button onClick={addConflictExample}>
            添加冲突示例
          </Button>
          <Button onClick={clearAllocations}>
            清空
          </Button>
        </Space>

        {allocations.length > 0 && (
          <div style={{ marginBottom: '16px' }}>
            <Title level={5}>当前分配：</Title>
            <List
              dataSource={allocations}
              renderItem={allocation => {
                const pin = chip.getPinById(allocation.pinId);
                return (
                  <List.Item>
                    <Space>
                      <Tag color="blue">{pin?.name || allocation.pinId}</Tag>
                      <Text>{allocation.functionName}</Text>
                      {allocation.customName && (
                        <Text type="secondary">({allocation.customName})</Text>
                      )}
                    </Space>
                  </List.Item>
                );
              }}
            />
          </div>
        )}

        {conflicts && (
          <div>
            <Divider />
            <Title level={5}>冲突检测结果：</Title>
            <Alert
              message={`检测到 ${conflicts.stats.total} 个冲突`}
              description={
                <div>
                  <Text>严重: {conflicts.stats.critical} </Text>
                  <Text>高: {conflicts.stats.high} </Text>
                  <Text>中: {conflicts.stats.medium} </Text>
                  <Text>低: {conflicts.stats.low}</Text>
                </div>
              }
              type={conflicts.stats.total > 0 ? 'warning' : 'success'}
              style={{ marginBottom: '16px' }}
            />

            {conflicts.conflicts.length > 0 && (
              <List
                dataSource={conflicts.conflicts}
                renderItem={(conflict: any, index: number) => (
                  <List.Item>
                    <Alert
                      message={`冲突 ${index + 1}: ${conflict.message}`}
                      description={
                        <div>
                          <Text>类型: {conflict.type}</Text>
                          <br />
                          <Text>严重程度: {conflict.severity}</Text>
                          <br />
                          {conflict.suggestion && (
                            <>
                              <Text>建议: {conflict.suggestion}</Text>
                              <br />
                            </>
                          )}
                          <Text>相关引脚: {conflict.pinIds.join(', ')}</Text>
                        </div>
                      }
                      type={
                        conflict.severity === 'critical'
                          ? 'error'
                          : conflict.severity === 'high'
                          ? 'warning'
                          : 'info'
                      }
                      style={{ width: '100%' }}
                    />
                  </List.Item>
                )}
              />
            )}
          </div>
        )}
      </Card>

      <Card title="引脚验证示例">
        <Space direction="vertical" style={{ width: '100%' }}>
          <div>
            <Text strong>验证 GPIO21 分配 I2C：</Text>
            {(() => {
              const result = chip.validatePinAllocation('gpio21', 'i2c');
              return (
                <Tag color={result.valid ? 'success' : 'error'}>
                  {result.valid ? '✓ 有效' : `✗ ${result.reason}`}
                </Tag>
              );
            })()}
          </div>
          <div>
            <Text strong>验证 GPIO34 分配 PWM：</Text>
            {(() => {
              const result = chip.validatePinAllocation('gpio34', 'pwm');
              return (
                <Tag color={result.valid ? 'success' : 'error'}>
                  {result.valid ? '✓ 有效' : `✗ ${result.reason}`}
                </Tag>
              );
            })()}
          </div>
        </Space>
      </Card>
    </div>
  );
};

export default ChipDemo;

