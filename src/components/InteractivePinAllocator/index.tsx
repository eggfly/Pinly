import React, { useState } from 'react'
import { Card, Button, Space, Typography, Row, Col, message, Select, Tag } from 'antd'
import { useTranslation } from 'react-i18next'
import { 
  SaveOutlined,
  ClearOutlined,
  ExportOutlined
} from '@ant-design/icons'
import { usePinStore } from '@/stores/usePinStore'
import { MCUType, PinFunction, PinDefinition } from '@/types'
import { getMCUPins, checkAllConflicts } from '@/utils/conflictChecker'
import { getChip, getAllChipMetadata } from '@/core/registry'
import { DeviceType } from '@/core/types'
import ChipVisualizationSVG from './ChipVisualizationSVG'
import ESP32S3QFNVisualization from './ESP32S3QFNVisualization'
import PinTableList from './PinTableList'
import AllocationSummary from './AllocationSummary'
import ExportModal from './ExportModal'

const { Title, Text } = Typography
const { Option } = Select

const InteractivePinAllocator: React.FC = () => {
  const { t } = useTranslation()
  const {
    selectedMCU,
    setSelectedMCU,
    allocations,
    addAllocation,
    removeAllocation,
    clearAllocations,
    conflicts,
    setConflicts,
  } = usePinStore()

  const [selectedPin, setSelectedPin] = useState<PinDefinition | null>(null)
  const [showExportModal, setShowExportModal] = useState(false)
  const [showSummary, setShowSummary] = useState(false)
  const [hoveredPin, setHoveredPin] = useState<string | null>(null)

  // 获取所有注册的芯片和开发板（用于下拉列表）
  const allChips = getAllChipMetadata();
  const mainChipIds = new Set([
    'esp32-chip',
    'esp32-devkitc',
    'esp32-s3-chip',
    'esp32-s3-devkitc',
    'rp2040-chip',
    'rp2040-pico',
  ]);
  const availableChips = allChips.filter(c => mainChipIds.has(c.id) && c.deviceType);
  const sortedChips = [...availableChips].sort((a, b) => {
    if (a.deviceType === DeviceType.BOARD && b.deviceType === DeviceType.CHIP) return -1;
    if (a.deviceType === DeviceType.CHIP && b.deviceType === DeviceType.BOARD) return 1;
    return a.name.localeCompare(b.name);
  });

  // 获取当前MCU的引脚定义（兼容旧系统）
  const pins = getMCUPins(selectedMCU)
  
  // 调试日志
  React.useEffect(() => {
    console.log('[InteractivePinAllocator] MCU changed:', selectedMCU)
    console.log('[InteractivePinAllocator] Pins count:', pins.length)
    console.log('[InteractivePinAllocator] First 3 pins:', pins.slice(0, 3))
    console.log('[InteractivePinAllocator] Allocations count:', allocations.length)
  }, [selectedMCU, pins, allocations])
  
  // 检查冲突（当 MCU 或分配改变时）
  React.useEffect(() => {
    console.log('[InteractivePinAllocator] Checking conflicts for MCU:', selectedMCU)
    const newConflicts = checkAllConflicts(allocations, selectedMCU)
    console.log('[InteractivePinAllocator] Found conflicts:', newConflicts.length)
    setConflicts(newConflicts)
  }, [allocations, selectedMCU, setConflicts])

  // 处理引脚选择
  const handlePinClick = (pin: PinDefinition) => {
    setSelectedPin(pin)
  }

  // 处理引脚功能分配
  const handlePinAllocate = (pinId: string, pinFunction: PinFunction) => {
    const pin = pins.find(p => p.id === pinId)
    if (!pin) return

    // 检查引脚是否支持该功能
    if (!pin.functions.includes(pinFunction)) {
      message.error(t('message.pinNotSupported', { pin: pin.name, function: pinFunction }))
      return
    }

    // 检查是否已分配
    const existingAllocation = allocations.find(a => a.pinId === pinId)
    if (existingAllocation) {
      // 更新现有分配
      addAllocation({ ...existingAllocation, pinFunction })
      message.success(t('message.pinUpdated', { pin: pin.name, function: pinFunction }))
    } else {
      // 创建新分配
      addAllocation({
        pinId,
        pinFunction,
        customName: `${pin.name}_${pinFunction}`,
        notes: ''
      })
      message.success(t('message.pinAllocated', { pin: pin.name, function: pinFunction }))
    }
  }

  // 处理引脚取消分配
  const handlePinDeallocate = (pinId: string) => {
    removeAllocation(pinId)
    message.success(t('message.pinDeallocated'))
  }

  // 清空所有分配
  const handleClearAll = () => {
    clearAllocations()
    message.success(t('message.allCleared'))
  }


  // 导出功能
  const handleExport = () => {
    setShowExportModal(true)
  }

  return (
    <div className="space-y-6">
      {/* 头部控制区 */}
      <Card>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div>
            <Title level={2} className="!mb-2">{t('allocator.title')}</Title>
            <Text type="secondary">
              {t('allocator.subtitle')}
            </Text>
          </div>
          
          <Space wrap>
            <Select
              value={selectedMCU}
              onChange={setSelectedMCU}
              style={{ width: 300 }}
              placeholder={t('allocator.selectMCU')}
            >
              {sortedChips.map(chip => {
                const deviceTypeLabel = chip.deviceType === DeviceType.BOARD 
                  ? t('deviceType.board') 
                  : t('deviceType.chip');
                const deviceTypeColor = chip.deviceType === DeviceType.BOARD ? 'blue' : 'green';
                
                // 将新的芯片 ID 映射到旧的 MCUType（为了兼容）
                let mcuType: MCUType | null = null;
                if (chip.id === 'esp32-chip' || chip.id === 'esp32-devkitc') {
                  mcuType = MCUType.ESP32;
                } else if (chip.id === 'esp32-s3-chip' || chip.id === 'esp32-s3-devkitc') {
                  mcuType = MCUType.ESP32_S3;
                } else if (chip.id === 'rp2040-chip' || chip.id === 'rp2040-pico') {
                  mcuType = MCUType.PICO2040;
                }
                
                if (!mcuType) return null;
                
                // 根据芯片 ID 获取 i18n 翻译名称
                const i18nKey = `mcu.${chip.id.replace(/-/g, '')}`;
                const translatedName = t(i18nKey);
                const displayName = translatedName !== i18nKey ? translatedName : chip.name;
                
                return (
                  <Option key={chip.id} value={mcuType}>
                    <Space>
                      <span>{displayName}</span>
                      <Tag color={deviceTypeColor} size="small">
                        {deviceTypeLabel}
                      </Tag>
                    </Space>
                  </Option>
                );
              })}
            </Select>
            
            <Button 
              icon={<ClearOutlined />} 
              onClick={handleClearAll}
              danger
            >
              {t('common.clearAll')}
            </Button>
            
            <Button 
              icon={<SaveOutlined />} 
              type="primary"
            >
              {t('allocator.saveProject')}
            </Button>
            
            <Button 
              icon={<ExportOutlined />} 
              onClick={handleExport}
            >
              {t('common.export')}
            </Button>
          </Space>
        </div>
      </Card>

      {/* 统计信息 */}
      <Card>
        <Row gutter={16}>
          <Col span={6}>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary-600">
                {allocations.length}
              </div>
              <div className="text-sm text-gray-500">{t('allocator.allocatedPins')}</div>
            </div>
          </Col>
          <Col span={6}>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {conflicts.filter(c => c.severity === 'high' || c.severity === 'critical').length}
              </div>
              <div className="text-sm text-gray-500">{t('allocator.criticalConflicts')}</div>
            </div>
          </Col>
          <Col span={6}>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {conflicts.filter(c => c.severity === 'medium').length}
              </div>
              <div className="text-sm text-gray-500">{t('allocator.mediumConflicts')}</div>
            </div>
          </Col>
          <Col span={6}>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {pins.length - allocations.length}
              </div>
              <div className="text-sm text-gray-500">{t('allocator.availablePins')}</div>
            </div>
          </Col>
        </Row>
      </Card>

      {/* 芯片可视化 */}
      <Card title={t('allocator.chipLayout')} size="small">
        {/* 根据 MCU 类型选择不同的可视化组件 */}
        {selectedMCU === MCUType.ESP32_S3 ? (
          <ESP32S3QFNVisualization
            pins={pins}
            allocations={allocations}
            conflicts={conflicts}
            onPinClick={handlePinClick}
            selectedPin={selectedPin}
            hoveredPin={hoveredPin}
            onPinHover={setHoveredPin}
          />
        ) : (
          <ChipVisualizationSVG
            pins={pins}
            allocations={allocations}
            conflicts={conflicts}
            onPinClick={handlePinClick}
            selectedPin={selectedPin}
            hoveredPin={hoveredPin}
            onPinHover={setHoveredPin}
          />
        )}
      </Card>

      {/* 引脚列表表格 */}
      <Card title={t('allocator.pinList')} size="small">
        <PinTableList
          pins={pins}
          allocations={allocations}
          conflicts={conflicts}
          hoveredPin={hoveredPin}
          selectedPin={selectedPin}
          onPinClick={handlePinClick}
          onPinHover={setHoveredPin}
        />
      </Card>

      {/* 分配汇总 */}
      {showSummary && (
        <AllocationSummary
          allocations={allocations}
          conflicts={conflicts}
          onClose={() => setShowSummary(false)}
        />
      )}

      {/* 导出模态框 */}
      <ExportModal
        visible={showExportModal}
        onClose={() => setShowExportModal(false)}
        allocations={allocations}
        conflicts={conflicts}
        mcu={selectedMCU}
      />
    </div>
  )
}

export default InteractivePinAllocator
