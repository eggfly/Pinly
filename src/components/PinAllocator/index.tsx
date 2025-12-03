import React, { useState, useEffect } from 'react'
import { Card, Select, Input, Button, Space, Typography, Row, Col, message } from 'antd'
import { SearchOutlined, ClearOutlined, SaveOutlined } from '@ant-design/icons'
import { usePinStore } from '@/stores/usePinStore'
import { MCUType, PinFunction } from '@/types'
import { getMCUPins } from '@/utils/conflictChecker'
import { checkAllConflicts } from '@/utils/conflictChecker'
import PinCard from './PinCard'

const { Title, Text } = Typography
const { Option } = Select

const PinAllocator: React.FC = () => {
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
    searchQuery,
    setSearchQuery,
    filterType,
    setFilterType,
  } = usePinStore()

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

  const [selectedPin, setSelectedPin] = useState<string | null>(null)

  // 获取当前MCU的引脚定义
  const pins = getMCUPins(selectedMCU)
  
  // 过滤引脚
  const filteredPins = pins.filter(pin => {
    const matchesSearch = pin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         pin.id.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter = !filterType || pin.type === filterType
    return matchesSearch && matchesFilter
  })

  // 检查冲突
  useEffect(() => {
    const newConflicts = checkAllConflicts(allocations, selectedMCU)
    setConflicts(newConflicts)
  }, [allocations, selectedMCU, setConflicts])

  // 处理引脚选择
  const handlePinSelect = (pinId: string) => {
    setSelectedPin(pinId)
  }

  // 处理功能分配
  const handleFunctionAllocate = (pinId: string, pinFunction: PinFunction) => {
    const pin = pins.find(p => p.id === pinId)
    if (!pin) return

    // 检查引脚是否支持该功能
    if (!pin.functions.includes(pinFunction)) {
      message.error(`引脚 ${pin.name} 不支持 ${pinFunction} 功能`)
      return
    }

    // 检查是否已分配
    const existingAllocation = allocations.find(a => a.pinId === pinId)
    if (existingAllocation) {
      // 更新现有分配
      addAllocation({ ...existingAllocation, pinFunction })
      message.success(`已更新引脚 ${pin.name} 的功能为 ${pinFunction}`)
    } else {
      // 创建新分配
      addAllocation({
        pinId,
        pinFunction,
        customName: `${pin.name}_${pinFunction}`,
        notes: ''
      })
      message.success(`已为引脚 ${pin.name} 分配 ${pinFunction} 功能`)
    }
  }

  // 处理引脚取消分配
  const handlePinDeallocate = (pinId: string) => {
    removeAllocation(pinId)
    setSelectedPin(null)
    message.success('已取消引脚分配')
  }

  // 清空所有分配
  const handleClearAll = () => {
    clearAllocations()
    setSelectedPin(null)
    message.success('已清空所有引脚分配')
  }


  return (
    <div className="space-y-6">
      {/* 头部控制区 */}
      <Card>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div>
            <Title level={2} className="!mb-2">引脚分配器</Title>
            <Text type="secondary">
              选择微控制器类型，然后为引脚分配功能
            </Text>
          </div>
          
          <Space wrap>
            <Select
              value={selectedMCU}
              onChange={setSelectedMCU}
              style={{ width: 200 }}
              placeholder="选择微控制器"
            >
              <Option value={MCUType.ESP32}>ESP32</Option>
              <Option value={MCUType.PICO2040}>Pico 2040</Option>
              <Option value={MCUType.STM32}>STM32</Option>
            </Select>
            
            <Input
              placeholder="搜索引脚..."
              prefix={<SearchOutlined />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: 200 }}
            />
            
            <Select
              value={filterType}
              onChange={setFilterType}
              style={{ width: 150 }}
              placeholder="过滤类型"
              allowClear
            >
              <Option value="digital">数字引脚</Option>
              <Option value="analog">模拟引脚</Option>
              <Option value="power">电源引脚</Option>
              <Option value="ground">地线引脚</Option>
              <Option value="communication">通信引脚</Option>
            </Select>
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
              <div className="text-sm text-gray-500">已分配引脚</div>
            </div>
          </Col>
          <Col span={6}>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {conflicts.filter(c => c.severity === 'high' || c.severity === 'critical').length}
              </div>
              <div className="text-sm text-gray-500">严重冲突</div>
            </div>
          </Col>
          <Col span={6}>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {conflicts.filter(c => c.severity === 'medium').length}
              </div>
              <div className="text-sm text-gray-500">中等冲突</div>
            </div>
          </Col>
          <Col span={6}>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {pins.length - allocations.length}
              </div>
              <div className="text-sm text-gray-500">可用引脚</div>
            </div>
          </Col>
        </Row>
      </Card>

      {/* 引脚网格 */}
      <Card>
        <div className="flex justify-between items-center mb-4">
          <Title level={4} className="!mb-0">
            {selectedMCU.toUpperCase()} 引脚列表
          </Title>
          <Space>
            <Button 
              icon={<ClearOutlined />} 
              onClick={handleClearAll}
              danger
            >
              清空所有
            </Button>
            <Button 
              icon={<SaveOutlined />} 
              type="primary"
            >
              保存项目
            </Button>
          </Space>
        </div>
        
        <Row gutter={[16, 16]}>
          {filteredPins.map(pin => {
            const allocation = allocations.find(a => a.pinId === pin.id)
            
            return (
              <Col key={pin.id} xs={24} sm={12} md={8} lg={6} xl={4}>
                <PinCard
                  pin={pin}
                  allocation={allocation}
                  conflicts={conflicts.filter(c => c.pins.includes(pin.id))}
                  onSelect={handlePinSelect}
                  onAllocate={handleFunctionAllocate}
                  onDeallocate={handlePinDeallocate}
                  selected={selectedPin === pin.id}
                />
              </Col>
            )
          })}
        </Row>
      </Card>
    </div>
  )
}

export default PinAllocator
