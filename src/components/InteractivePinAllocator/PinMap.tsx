import React, { useState } from 'react'
import { Button, Tag, Tooltip, Dropdown, Menu } from 'antd'
import { 
  SettingOutlined, 
  CloseOutlined, 
  CheckCircleOutlined,
  ExclamationCircleOutlined 
} from '@ant-design/icons'
import { PinDefinition, PinAllocation, ConflictInfo, PinFunction } from '@/types'

interface PinMapProps {
  pins: PinDefinition[]
  allocations: PinAllocation[]
  conflicts: ConflictInfo[]
  onPinClick: (pin: PinDefinition) => void
  onPinAllocate: (pinId: string, pinFunction: PinFunction) => void
  onPinDeallocate: (pinId: string) => void
  selectedPin: PinDefinition | null
  orientation: 'left' | 'right' | 'top' | 'bottom'
}

const PinMap: React.FC<PinMapProps> = ({
  pins,
  allocations,
  conflicts,
  onPinClick,
  onPinAllocate,
  onPinDeallocate,
  selectedPin,
  orientation
}) => {
  const [hoveredPin, setHoveredPin] = useState<string | null>(null)

  // 获取引脚状态
  const getPinStatus = (pinId: string) => {
    const allocation = allocations.find(a => a.pinId === pinId)
    const pinConflicts = conflicts.filter(c => c.pins.includes(pinId))
    
    if (pinConflicts.length > 0) {
      return { status: 'conflict', allocation, conflicts: pinConflicts }
    } else if (allocation) {
      return { status: 'allocated', allocation, conflicts: [] }
    }
    return { status: 'available', allocation: null, conflicts: [] }
  }

  // 获取引脚颜色 - 与芯片可视化保持一致
  const getPinColor = (pin: PinDefinition) => {
    const { status, allocation } = getPinStatus(pin.id)
    
    if (status === 'conflict') return '#e74c3c' // 红色冲突
    if (status === 'allocated') {
      switch (allocation?.pinFunction) {
        case 'gpio': return '#27ae60' // 绿色 - GPIO
        case 'uart': return '#3498db' // 蓝色 - 串口
        case 'spi': return '#9b59b6' // 紫色 - SPI
        case 'i2c': return '#f39c12' // 橙色 - I2C
        case 'adc': return '#e67e22' // 深橙色 - ADC
        case 'pwm': return '#1abc9c' // 青色 - PWM
        case 'vcc': return '#e74c3c' // 红色 - 电源
        case 'gnd': return '#34495e' // 深灰色 - 地线
        case 'touch': return '#e91e63' // 粉色 - 触摸
        case 'dac': return '#8e44ad' // 深紫色 - DAC
        default: return '#27ae60'
      }
    }
    
    // 根据引脚类型返回默认颜色 - 参考ESP32-S3图例
    switch (pin.type) {
      case 'digital': return '#95a5a6' // 浅灰色 - 数字引脚
      case 'analog': return '#f39c12' // 橙色 - 模拟引脚
      case 'power': return '#e74c3c' // 红色 - 电源引脚
      case 'ground': return '#34495e' // 深灰色 - 地线引脚
      case 'communication': return '#9b59b6' // 紫色 - 通信引脚
      case 'reserved': return '#7f8c8d' // 中灰色 - 保留引脚
      default: return '#bdc3c7' // 默认浅灰色
    }
  }

  // 获取功能颜色 - 与ESP32-S3专业图例保持一致
  const getFunctionColor = (pinFunction: PinFunction) => {
    switch (pinFunction) {
      case 'gpio': return '#27ae60' // 绿色 - GPIO
      case 'uart': return '#3498db' // 蓝色 - 串口
      case 'spi': return '#9b59b6' // 紫色 - SPI
      case 'i2c': return '#f39c12' // 橙色 - I2C
      case 'adc': return '#e67e22' // 深橙色 - ADC
      case 'pwm': return '#1abc9c' // 青色 - PWM
      case 'vcc': return '#e74c3c' // 红色 - 电源
      case 'gnd': return '#34495e' // 深灰色 - 地线
      case 'touch': return '#e91e63' // 粉色 - 触摸
      case 'dac': return '#8e44ad' // 深紫色 - DAC
      default: return '#27ae60'
    }
  }

  // 获取功能菜单
  const getFunctionMenu = (pin: PinDefinition) => (
    <Menu
      onClick={({ key }) => onPinAllocate(pin.id, key as PinFunction)}
      items={pin.functions.map(func => ({
        key: func,
        label: (
          <div className="flex items-center space-x-2">
            <div 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: getFunctionColor(func) }}
            />
            <span>{func.toUpperCase()}</span>
          </div>
        )
      }))}
    />
  )

  // 渲染引脚
  const renderPin = (pin: PinDefinition) => {
    const { status, allocation, conflicts: pinConflicts } = getPinStatus(pin.id)
    const isSelected = selectedPin?.id === pin.id
    const isHovered = hoveredPin === pin.id

    return (
      <div
        key={pin.id}
        className={`relative p-2 m-1 rounded-lg border-2 transition-all duration-200 cursor-pointer ${
          isSelected ? 'border-blue-500 bg-blue-50' :
          isHovered ? 'border-green-400 bg-green-25' :
          status === 'conflict' ? 'border-red-500 bg-red-50' :
          status === 'allocated' ? 'border-green-500 bg-green-50' :
          'border-gray-200 bg-white hover:border-gray-400'
        }`}
        onClick={() => onPinClick(pin)}
        onMouseEnter={() => setHoveredPin(pin.id)}
        onMouseLeave={() => setHoveredPin(null)}
      >
        {/* 引脚状态图标 */}
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center space-x-1">
            {status === 'conflict' && <ExclamationCircleOutlined className="text-red-500" />}
            {status === 'allocated' && <CheckCircleOutlined className="text-green-500" />}
          </div>
          
          {/* 操作按钮 */}
          <div className="flex space-x-1">
            {status === 'allocated' ? (
              <Button
                size="small"
                danger
                icon={<CloseOutlined />}
                onClick={(e) => {
                  e.stopPropagation()
                  onPinDeallocate(pin.id)
                }}
              />
            ) : (
              <Dropdown
                overlay={getFunctionMenu(pin)}
                trigger={['click']}
                placement="bottomRight"
              >
                <Button
                  size="small"
                  type="primary"
                  icon={<SettingOutlined />}
                  onClick={(e) => e.stopPropagation()}
                />
              </Dropdown>
            )}
          </div>
        </div>

        {/* 引脚信息 */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-medium text-sm">{pin.name}</span>
            <span className="text-xs text-gray-500">#{pin.number}</span>
          </div>
          
          {/* 引脚类型 */}
          <Tag 
            color={getPinColor(pin)}
            className="text-xs"
          >
            {pin.type.toUpperCase()}
          </Tag>

          {/* 当前分配 */}
          {allocation && (
            <div className="space-y-1">
              <Tag 
                color={getPinColor(pin)}
                className="text-xs"
              >
                {allocation.pinFunction.toUpperCase()}
              </Tag>
              {allocation.customName && (
                <div className="text-xs text-gray-600 truncate">
                  {allocation.customName}
                </div>
              )}
            </div>
          )}

          {/* 冲突信息 */}
          {pinConflicts.length > 0 && (
            <div className="space-y-1">
              {pinConflicts.slice(0, 2).map((conflict, index) => (
                <Tooltip key={index} title={conflict.message}>
                  <Tag 
                    color="red"
                    className="text-xs"
                  >
                    {conflict.severity.toUpperCase()}
                  </Tag>
                </Tooltip>
              ))}
              {pinConflicts.length > 2 && (
                <span className="text-xs text-red-500">
                  +{pinConflicts.length - 2} 更多
                </span>
              )}
            </div>
          )}

          {/* 支持的功能 */}
          {status === 'available' && (
            <div className="text-xs text-gray-500">
              支持: {pin.functions.slice(0, 3).join(', ')}
              {pin.functions.length > 3 && '...'}
            </div>
          )}
        </div>
      </div>
    )
  }

  // 根据方向渲染布局
  const getLayoutClass = () => {
    switch (orientation) {
      case 'left':
      case 'right':
        return 'flex flex-col space-y-2'
      case 'top':
      case 'bottom':
        return 'flex flex-wrap gap-2'
      default:
        return 'flex flex-col space-y-2'
    }
  }

  return (
    <div className={getLayoutClass()}>
      {pins.map(renderPin)}
    </div>
  )
}

export default PinMap
