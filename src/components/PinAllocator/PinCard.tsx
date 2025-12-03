import React from 'react'
import { Card, Tag, Button, Typography, Tooltip, Badge } from 'antd'
import { 
  CheckCircleOutlined, 
  ExclamationCircleOutlined, 
  CloseCircleOutlined,
  SettingOutlined 
} from '@ant-design/icons'
import { PinDefinition, PinAllocation, ConflictInfo, PinFunction } from '@/types'
import classNames from 'classnames'

interface PinCardProps {
  pin: PinDefinition
  allocation?: PinAllocation
  conflicts: ConflictInfo[]
  onSelect: (pinId: string) => void
  onAllocate: (pinId: string, pinFunction: PinFunction) => void
  onDeallocate: (pinId: string) => void
  selected?: boolean
}

const PinCard: React.FC<PinCardProps> = ({
  pin,
  allocation,
  conflicts,
  onSelect,
  onAllocate,
  onDeallocate,
  selected = false
}) => {
  const { Text } = Typography

  const hasConflicts = conflicts.length > 0
  const isAllocated = !!allocation

  // 获取引脚类型颜色
  const getPinTypeColor = (type: string) => {
    switch (type) {
      case 'digital':
        return 'green'
      case 'analog':
        return 'orange'
      case 'power':
        return 'red'
      case 'ground':
        return 'gray'
      case 'communication':
        return 'purple'
      case 'reserved':
        return 'default'
      default:
        return 'blue'
    }
  }

  // 获取功能标签颜色
  const getFunctionColor = (pinFunction: PinFunction) => {
    switch (pinFunction) {
      case 'gpio':
        return 'blue'
      case 'adc':
        return 'orange'
      case 'dac':
        return 'cyan'
      case 'pwm':
        return 'purple'
      case 'uart':
        return 'green'
      case 'spi':
        return 'magenta'
      case 'i2c':
        return 'lime'
      case 'can':
        return 'red'
      case 'usb':
        return 'gold'
      default:
        return 'default'
    }
  }

  // 获取状态图标
  const getStatusIcon = () => {
    if (hasConflicts) {
      return <ExclamationCircleOutlined className="text-red-500" />
    } else if (isAllocated) {
      return <CheckCircleOutlined className="text-green-500" />
    }
    return <CloseCircleOutlined className="text-gray-400" />
  }

  // 获取卡片样式类
  const cardClassName = classNames(
    'pin-card transition-all duration-200 cursor-pointer',
    {
      'selected': selected,
      'conflict': hasConflicts,
      'allocated': isAllocated && !hasConflicts,
    }
  )

  return (
    <Badge 
      count={conflicts.length} 
      size="small" 
      offset={[-10, 10]}
      style={{ backgroundColor: hasConflicts ? '#ff4d4f' : '#52c41a' }}
    >
      <Card
        className={cardClassName}
        size="small"
        hoverable
        onClick={() => onSelect(pin.id)}
        bodyStyle={{ padding: '12px' }}
      >
        <div className="space-y-2">
          {/* 引脚名称和状态 */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {getStatusIcon()}
              <Text strong className="text-sm">
                {pin.name}
              </Text>
            </div>
            <Text type="secondary" className="text-xs">
              #{pin.number}
            </Text>
          </div>

          {/* 引脚类型 */}
          <div>
            <Tag 
              color={getPinTypeColor(pin.type)}
            >
              {pin.type.toUpperCase()}
            </Tag>
          </div>

          {/* 电压信息 */}
          {pin.voltage && (
            <div>
              <Text type="secondary" className="text-xs">
                电压: {pin.voltage}V
              </Text>
            </div>
          )}

          {/* 电流信息 */}
          {pin.current && (
            <div>
              <Text type="secondary" className="text-xs">
                电流: {pin.current}mA
              </Text>
            </div>
          )}

          {/* 当前分配 */}
          {allocation && (
            <div className="space-y-1">
              <Tag 
                color={getFunctionColor(allocation.pinFunction)}
              >
                {allocation.pinFunction.toUpperCase()}
              </Tag>
              {allocation.customName && (
                <div>
                  <Text type="secondary" className="text-xs">
                    {allocation.customName}
                  </Text>
                </div>
              )}
            </div>
          )}

          {/* 支持的功能 */}
          {!isAllocated && (
            <div>
              <Text type="secondary" className="text-xs">
                支持: {pin.functions.slice(0, 3).join(', ')}
                {pin.functions.length > 3 && '...'}
              </Text>
            </div>
          )}

          {/* 冲突信息 */}
          {hasConflicts && (
            <div className="space-y-1">
              {conflicts.slice(0, 2).map((conflict, index) => (
                <Tooltip key={index} title={conflict.message}>
                  <Tag 
                    color="red"
                    className="text-xs"
                  >
                    {conflict.severity.toUpperCase()}
                  </Tag>
                </Tooltip>
              ))}
              {conflicts.length > 2 && (
                <Text type="secondary" className="text-xs">
                  +{conflicts.length - 2} 更多
                </Text>
              )}
            </div>
          )}

          {/* 操作按钮 */}
          <div className="flex justify-end space-x-1">
            {isAllocated ? (
              <Button
                size="small"
                danger
                onClick={(e) => {
                  e.stopPropagation()
                  onDeallocate(pin.id)
                }}
              >
                取消
              </Button>
            ) : (
              <Button
                size="small"
                type="primary"
                icon={<SettingOutlined />}
                onClick={(e) => {
                  e.stopPropagation()
                  // 这里可以打开功能选择对话框
                  onAllocate(pin.id, PinFunction.GPIO)
                }}
              >
                分配
              </Button>
            )}
          </div>
        </div>
      </Card>
    </Badge>
  )
}

export default PinCard
