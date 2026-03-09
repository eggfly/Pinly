import React from 'react'
import { Table, Tag, Tooltip, Badge } from 'antd'
import { useTranslation } from 'react-i18next'
import { ExclamationCircleOutlined, CheckCircleOutlined } from '@ant-design/icons'
import { PinDefinition, PinAllocation, ConflictInfo } from '@/types'
import type { ColumnsType } from 'antd/es/table'
import EditableAllocationCell from './EditableAllocationCell'
import { usePinStore } from '@/stores/usePinStore'

interface PinTableListProps {
  pins: PinDefinition[]
  allocations: PinAllocation[]
  conflicts: ConflictInfo[]
  hoveredPin: string | null
  selectedPin: PinDefinition | null
  onPinClick: (pin: PinDefinition) => void
  onPinHover: (pinId: string | null) => void
}

const PinTableList: React.FC<PinTableListProps> = ({
  pins,
  allocations,
  conflicts,
  hoveredPin,
  selectedPin,
  onPinClick,
  onPinHover,
}) => {
  const { t } = useTranslation()
  const { addAllocation, updateAllocation } = usePinStore()
  // 获取引脚状态
  const getPinStatus = (pinId: string) => {
    const allocation = allocations.find(a => a.pinId === pinId)
    const pinConflicts = conflicts.filter(c => c.pins.includes(pinId))
    return { allocation, conflicts: pinConflicts }
  }
  
  // 格式化 IO 类型显示
  const formatIOType = (pin: PinDefinition): string => {
    if (pin.busInfo) {
      const { type, busNumber, signal } = pin.busInfo
      const busType = type.toUpperCase()
      if (signal) {
        return `${busType} #${busNumber} (${signal})`
      }
      return `${busType} #${busNumber}`
    }
    
    if (pin.adcChannel) {
      return `ADC (CH${pin.adcChannel})`
    }
    
    if (pin.dacChannel) {
      return `DAC (CH${pin.dacChannel})`
    }
    
    if (pin.touchChannel !== undefined) {
      return `Touch (CH${pin.touchChannel})`
    }
    
    return 'GPIO'
  }
  
  
  // 格式化上拉下拉类型
  const formatPullType = (pin: PinDefinition): string => {
    if (!pin.pullType || pin.pullType === 'none') return t('pinTable.none')
    
    const map: Record<string, string> = {
      'internal-pullup': t('pinTable.internalPullup'),
      'internal-pulldown': t('pinTable.internalPulldown'),
      'external-pullup': t('pinTable.externalPullup'),
      'external-pulldown': t('pinTable.externalPulldown'),
    }
    
    return map[pin.pullType] || pin.pullType
  }
  
  // 格式化驱动类型
  const formatDriveType = (pin: PinDefinition): string => {
    if (pin.driveType) {
      return pin.driveType === 'push-pull' ? t('pinTable.pushPull') : t('pinTable.openDrain')
    }
    return t('pinTable.none')
  }
  
  // 表格列定义
  const columns: ColumnsType<PinDefinition> = [
    {
      title: t('pinTable.pin'),
      dataIndex: 'name',
      key: 'name',
      width: 100,
      fixed: 'left',
      render: (name: string, pin: PinDefinition) => {
        const { allocation, conflicts: pinConflicts } = getPinStatus(pin.id)
        const isSelected = selectedPin?.id === pin.id
        const isHovered = hoveredPin === pin.id
        
        return (
          <div
            className={`flex items-center space-x-2 cursor-pointer p-1 rounded ${
              isSelected ? 'bg-blue-100' : isHovered ? 'bg-yellow-50' : ''
            }`}
            onClick={() => onPinClick(pin)}
            onMouseEnter={() => onPinHover(pin.id)}
            onMouseLeave={() => onPinHover(null)}
          >
            <span className="font-bold">{name}</span>
            {pin.isStrappingPin && (
              <Tooltip title={`Strapping Pin: ${pin.strappingFunction}`}>
                <Badge color="red" text="S" />
              </Tooltip>
            )}
            {pinConflicts.length > 0 && (
              <Tooltip title={pinConflicts.map(c => c.message).join('; ')}>
                <ExclamationCircleOutlined className="text-red-500" />
              </Tooltip>
            )}
            {allocation && (
              <CheckCircleOutlined className="text-green-500" />
            )}
          </div>
        )
      },
    },
    {
      title: t('pinTable.allocation'),
      key: 'allocation',
      width: 300,
      render: (_: any, pin: PinDefinition) => {
        const { allocation } = getPinStatus(pin.id)
        
        // 处理保存
        const handleSave = (updates: any) => {
          if (allocation) {
            // 更新现有分配
            updateAllocation(pin.id, {
              ...updates,
              // 如果有 gpioMatrixFunction，更新 functionName
              functionName: updates.gpioMatrixFunction?.type || allocation.pinFunction || 'gpio',
            })
          } else {
            // 创建新分配
            const functionName = updates.gpioMatrixFunction?.type || 'gpio'
            addAllocation({
              pinId: pin.id,
              pinFunction: functionName as any, // 向后兼容
              functionName,
              ...updates,
            })
          }
        }
        
        return (
          <EditableAllocationCell
            pin={pin as any}
            allocation={allocation as any}
            onSave={handleSave}
          />
        )
      },
    },
    {
      title: t('pinTable.ioType'),
      key: 'ioType',
      width: 150,
      render: (_: any, pin: PinDefinition) => {
        return <Tag>{formatIOType(pin)}</Tag>
      },
    },
    {
      title: t('pinTable.notes'),
      key: 'notes',
      width: 200,
      render: (_: any, pin: PinDefinition) => {
        const { allocation } = getPinStatus(pin.id)
        const notes: string[] = []
        
        if (pin.isStrappingPin) {
          notes.push(`Strapping: ${pin.strappingFunction || '是'}`)
        }
        
        if (allocation?.notes) {
          notes.push(allocation.notes)
        }
        
        if (pin.description) {
          notes.push(pin.description)
        }
        
        return notes.length > 0 ? (
          <div className="text-xs text-gray-600">
            {notes.map((note, i) => (
              <div key={i}>{note}</div>
            ))}
          </div>
        ) : (
          <span className="text-gray-400">-</span>
        )
      },
    },
    {
      title: t('pinTable.conflicts'),
      key: 'conflicts',
      width: 100,
      render: (_: any, pin: PinDefinition) => {
        const { conflicts: pinConflicts } = getPinStatus(pin.id)
        if (pinConflicts.length > 0) {
          const criticalCount = pinConflicts.filter(c => c.severity === 'critical').length
          const highCount = pinConflicts.filter(c => c.severity === 'high').length
          
          return (
            <div>
              {criticalCount > 0 && (
                <Tag color="red">严重 {criticalCount}</Tag>
              )}
              {highCount > 0 && (
                <Tag color="orange">高 {highCount}</Tag>
              )}
              {pinConflicts.length > criticalCount + highCount && (
                <Tag color="yellow">{t('common.other')} {pinConflicts.length - criticalCount - highCount}</Tag>
              )}
            </div>
          )
        }
        return <span className="text-gray-400">{t('pinTable.none')}</span>
      },
    },
    {
      title: t('pinTable.strappingPin'),
      key: 'strapping',
      width: 120,
      render: (_: any, pin: PinDefinition) => {
        if (pin.isStrappingPin) {
          return (
            <Tooltip title={pin.strappingFunction || t('pinTable.strappingPin')}>
              <Tag color="red">{t('pinTable.yes')}</Tag>
            </Tooltip>
          )
        }
        return <span className="text-gray-400">{t('pinTable.no')}</span>
      },
    },
    {
      title: t('pinTable.pullType'),
      key: 'pull',
      width: 120,
      render: (_: any, pin: PinDefinition) => {
        return <span>{formatPullType(pin)}</span>
      },
    },
    {
      title: t('pinTable.driveType'),
      key: 'drive',
      width: 120,
      render: (_: any, pin: PinDefinition) => {
        return <span>{formatDriveType(pin)}</span>
      },
    },
  ]
  
  // 准备表格数据
  const tableData = pins
    .filter(pin => pin.number >= 0) // 只显示 GPIO 引脚，不显示电源和地
    .sort((a, b) => a.number - b.number)
  
  return (
    <div className="w-full">
      <style>{`
        .compact-pin-table .ant-table-tbody > tr > td {
          padding: 4px 8px !important;
          font-size: 12px;
          line-height: 1.2;
        }
        .compact-pin-table .ant-table-thead > tr > th {
          padding: 6px 8px !important;
          font-size: 12px;
          line-height: 1.2;
        }
        .compact-pin-table .ant-table-tbody > tr {
          height: 32px;
        }
      `}</style>
      <Table
        columns={columns}
        dataSource={tableData}
        rowKey="id"
        pagination={false}
        scroll={{ x: 1200, y: 600 }}
        size="small"
        className="compact-pin-table"
        onRow={(pin) => ({
          onClick: () => onPinClick(pin),
          onMouseEnter: () => onPinHover(pin.id),
          onMouseLeave: () => onPinHover(null),
          className: hoveredPin === pin.id ? 'bg-yellow-50' : selectedPin?.id === pin.id ? 'bg-blue-50' : '',
        })}
      />
    </div>
  )
}

export default PinTableList

