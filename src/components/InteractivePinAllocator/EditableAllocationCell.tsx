/**
 * 可编辑的分配单元格组件
 * 支持自定义名称输入和 GPIO Matrix 功能选择
 */

import React, { useState, useEffect, useRef } from 'react'
import { Input, Select, Tag, Tooltip, message } from 'antd'
import { EditOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons'
import { PinDefinition, PinAllocation, PinSignalInfo } from '@/core/types'
import { usePinStore } from '@/stores/usePinStore'

const { Option } = Select

interface EditableAllocationCellProps {
  pin: PinDefinition & { signals?: any[] }
  allocation: PinAllocation | undefined
  onSave: (allocation: any) => void
  onCancel?: () => void
}

const EditableAllocationCell: React.FC<EditableAllocationCellProps> = ({
  pin,
  allocation,
  onSave,
  onCancel,
}) => {
  const { allocations } = usePinStore()
  const [isEditing, setIsEditing] = useState(false)
  const [customName, setCustomName] = useState(allocation?.customName || '')
  const [selectedSignal, setSelectedSignal] = useState<PinSignalInfo | undefined>(
    allocation?.gpioMatrixFunction
  )
  const inputRef = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // 当 allocation 变化时更新状态
  useEffect(() => {
    setCustomName(allocation?.customName || '')
    setSelectedSignal(allocation?.gpioMatrixFunction)
  }, [allocation])

  // 获取可用的 GPIO Matrix 功能（从 pin.signals 中提取，排除 gpio 和 power）
  const getAvailableSignals = (): PinSignalInfo[] => {
    if (!pin.signals || !Array.isArray(pin.signals)) {
      return []
    }
    return pin.signals.filter(
      (signal: any) => signal.type !== 'gpio' && signal.type !== 'power'
    )
  }

  // 检查信号是否已被占用
  const isSignalOccupied = (signal: PinSignalInfo): { occupied: boolean; byPin?: string } => {
    // 创建信号的唯一标识
    const signalKey = getSignalKey(signal)
    
    // 检查其他引脚的分配
    for (const alloc of allocations) {
      if (alloc.pinId === pin.id) continue // 跳过当前引脚
      
      if (alloc.gpioMatrixFunction) {
        const allocSignalKey = getSignalKey(alloc.gpioMatrixFunction)
        if (allocSignalKey === signalKey) {
          return { occupied: true, byPin: alloc.pinId }
        }
      }
    }
    
    return { occupied: false }
  }

  // 获取信号的唯一标识
  const getSignalKey = (signal: PinSignalInfo): string => {
    if (signal.type === 'i2c' || signal.type === 'spi' || signal.type === 'uart' || signal.type === 'qspi') {
      return `${signal.type}_${signal.bus || 0}_${signal.signal}`
    }
    if (signal.type === 'pwm' || signal.type === 'adc' || signal.type === 'dac' || signal.type === 'touch') {
      return `${signal.type}_${signal.channel ?? 'default'}`
    }
    return `${signal.type}`
  }

  // 格式化信号显示名称
  const formatSignalName = (signal: PinSignalInfo): string => {
    if (signal.type === 'i2c') {
      return `I2C${signal.bus ?? 0} ${signal.signal}`
    }
    if (signal.type === 'spi') {
      return `SPI${signal.bus ?? 0} ${signal.signal}`
    }
    if (signal.type === 'uart') {
      return `UART${signal.bus ?? 0} ${signal.signal}`
    }
    if (signal.type === 'qspi') {
      return `QSPI${signal.bus ?? 0} ${signal.signal}`
    }
    if (signal.type === 'pwm') {
      return `PWM${signal.channel ?? ''}`
    }
    if (signal.type === 'adc') {
      return `ADC${signal.channel ?? ''}${signal.unit ? ` (${signal.unit})` : ''}`
    }
    if (signal.type === 'dac') {
      return `DAC${signal.channel ?? ''}`
    }
    if (signal.type === 'touch') {
      return `Touch${signal.channel ?? ''}`
    }
    return signal.type
  }

  // 开始编辑
  const handleStartEdit = () => {
    setIsEditing(true)
    setTimeout(() => {
      inputRef.current?.focus()
    }, 100)
  }

  // 保存
  const handleSave = () => {
    // 如果选择了信号，检查是否冲突
    if (selectedSignal) {
      const { occupied, byPin } = isSignalOccupied(selectedSignal)
      if (occupied && byPin !== pin.id) {
        message.warning(`该 GPIO Matrix 功能已被占用`)
        return
      }
    }

    onSave({
      customName: customName.trim() || undefined,
      gpioMatrixFunction: selectedSignal,
    })
    setIsEditing(false)
  }

  // 取消编辑
  const handleCancel = () => {
    setCustomName(allocation?.customName || '')
    setSelectedSignal(allocation?.gpioMatrixFunction)
    setIsEditing(false)
    onCancel?.()
  }

  // 处理失去焦点 - 自动保存
  const handleBlur = (e: React.FocusEvent) => {
    // 获取焦点移到的目标元素
    const relatedTarget = e.relatedTarget as Node | null
    
    // 如果焦点移到了组件外部，自动保存
    // 如果焦点还在组件内部（比如移到了按钮上），不保存，让按钮的 onClick 处理
    if (containerRef.current && relatedTarget) {
      // 焦点移到了组件外部
      if (!containerRef.current.contains(relatedTarget)) {
        handleSave()
      }
      // 否则焦点还在组件内部，不处理（让按钮的 onClick 处理）
    } else {
      // 没有 relatedTarget（比如点击了页面其他地方，或者 Tab 键移出）
      // 直接保存
      handleSave()
    }
  }

  // 处理键盘事件
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave()
    } else if (e.key === 'Escape') {
      handleCancel()
    }
  }

  const availableSignals = getAvailableSignals()

  // 显示模式
  if (!isEditing) {
    return (
      <div
        className="flex items-center space-x-2 cursor-pointer group"
        onClick={handleStartEdit}
      >
        {allocation ? (
          <>
            {allocation.customName && (
              <Tag color="blue">{allocation.customName}</Tag>
            )}
            {allocation.gpioMatrixFunction && (
              <Tag color="green">{formatSignalName(allocation.gpioMatrixFunction)}</Tag>
            )}
            {!allocation.customName && !allocation.gpioMatrixFunction && (
              <Tag color="green">{allocation.functionName.toUpperCase()}</Tag>
            )}
          </>
        ) : (
          <span className="text-gray-400">点击编辑</span>
        )}
        <EditOutlined className="opacity-0 group-hover:opacity-50 text-gray-400" />
      </div>
    )
  }

  // 编辑模式
  return (
    <div ref={containerRef} className="flex flex-col space-y-2 min-w-[300px]">
      <div className="flex items-center space-x-2">
        <Input
          ref={inputRef}
          placeholder="自定义名称（如 I2C_SDA）"
          value={customName}
          onChange={(e) => setCustomName(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          size="small"
        />
        <CheckOutlined
          className="text-green-500 cursor-pointer hover:text-green-700"
          onClick={handleSave}
        />
        <CloseOutlined
          className="text-red-500 cursor-pointer hover:text-red-700"
          onClick={handleCancel}
        />
      </div>
      
      {availableSignals.length > 0 && (
        <Select
          placeholder="选择 GPIO Matrix 功能（可选）"
          value={selectedSignal ? getSignalKey(selectedSignal) : undefined}
          onChange={(value) => {
            const signal = availableSignals.find(s => getSignalKey(s) === value)
            setSelectedSignal(signal)
          }}
          onBlur={handleBlur}
          size="small"
          style={{ width: '100%' }}
          allowClear
        >
          {availableSignals.map((signal) => {
            const { occupied, byPin } = isSignalOccupied(signal)
            const signalKey = getSignalKey(signal)
            const signalName = formatSignalName(signal)
            
            return (
              <Option
                key={signalKey}
                value={signalKey}
                disabled={occupied && byPin !== pin.id}
              >
                <div className="flex items-center justify-between">
                  <span className={occupied && byPin !== pin.id ? 'text-gray-400' : ''}>
                    {signalName}
                  </span>
                  {occupied && byPin !== pin.id && (
                    <Tooltip title={`已被 ${byPin} 占用`}>
                      <Tag color="default">已占用</Tag>
                    </Tooltip>
                  )}
                </div>
              </Option>
            )
          })}
        </Select>
      )}
      
      {selectedSignal && (
        <div className="text-xs text-gray-500">
          已选择: {formatSignalName(selectedSignal)}
        </div>
      )}
    </div>
  )
}

export default EditableAllocationCell

