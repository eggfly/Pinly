import React, { useState } from 'react'
import { PinDefinition, PinAllocation, ConflictInfo } from '@/types'

interface ESP32S3QFNVisualizationProps {
  pins: PinDefinition[]
  allocations: PinAllocation[]
  conflicts: ConflictInfo[]
  onPinClick: (pin: PinDefinition) => void
  selectedPin: PinDefinition | null
  hoveredPin: string | null
  onPinHover: (pinId: string | null) => void
}

// QFN-56 封装尺寸（7x7mm，56 引脚）
const QFN_SIZE = 168 // SVG 单位，60% 尺寸（280 * 0.6）

// 计算引脚位置（QFN 封装，四周分布）
// 基于每边的实际引脚数量和芯片中心位置
const calculatePinPosition = (
  side: 'top' | 'right' | 'bottom' | 'left',
  index: number,
  pinsOnThisSide: number,
  chipCenterX: number,
  chipCenterY: number,
  chipSize: number
) => {
  // 计算引脚间距（在芯片边缘均匀分布）
  const spacing = chipSize / (pinsOnThisSide + 1)
  const halfChip = chipSize / 2
  
  switch (side) {
    case 'top':
      return {
        x: chipCenterX - halfChip + spacing * (index + 1),
        y: chipCenterY - halfChip,
        angle: 90, // 竖着排列
      }
    case 'right':
      return {
        x: chipCenterX + halfChip,
        y: chipCenterY - halfChip + spacing * (index + 1),
        angle: 0, // 横向排列
      }
    case 'bottom':
      return {
        x: chipCenterX + halfChip - spacing * (index + 1),
        y: chipCenterY + halfChip,
        angle: -90, // 竖着排列（从上往下）
      }
    case 'left':
      return {
        x: chipCenterX - halfChip,
        y: chipCenterY + halfChip - spacing * (index + 1),
        angle: 0, // 横向排列
      }
    default:
      return { x: 0, y: 0, angle: 0 }
  }
}

// 获取引脚颜色
const getPinColor = (
  pin: PinDefinition,
  allocations: PinAllocation[],
  conflicts: ConflictInfo[],
  isHovered: boolean
): string => {
  if (isHovered) return '#f39c12' // 悬停时橙色高亮
  
  const allocation = allocations.find(a => a.pinId === pin.id)
  const pinConflicts = conflicts.filter(c => c.pins.includes(pin.id))
  
  if (pinConflicts.length > 0) return '#e74c3c' // 红色冲突
  
  if (allocation) {
    switch (allocation.pinFunction) {
      case 'gpio': return '#27ae60'
      case 'uart': return '#3498db'
      case 'spi': return '#9b59b6'
      case 'i2c': return '#f39c12'
      case 'adc': return '#e67e22'
      case 'pwm': return '#1abc9c'
      case 'vcc': return '#e74c3c'
      case 'gnd': return '#34495e'
      case 'touch': return '#e91e63'
      case 'dac': return '#8e44ad'
      default: return '#27ae60'
    }
  }
  
  // Strapping Pin 特殊标记
  if (pin.isStrappingPin) return '#ff6b6b'
  
  // 根据引脚类型返回默认颜色
  switch (pin.type) {
    case 'digital': return '#95a5a6'
    case 'analog': return '#f39c12'
    case 'power': return '#e74c3c'
    case 'ground': return '#34495e'
    case 'communication': return '#9b59b6'
    case 'reserved': return '#7f8c8d'
    default: return '#bdc3c7'
  }
}

const ESP32S3QFNVisualization: React.FC<ESP32S3QFNVisualizationProps> = ({
  pins,
  allocations,
  conflicts,
  onPinClick,
  selectedPin,
  hoveredPin,
    onPinHover,
  }) => {
  const [tooltip, setTooltip] = useState<{ pin: PinDefinition; x: number; y: number } | null>(null)
  
  // 引脚延伸长度
  const pinLength = 20
  // 计算实际需要的 SVG 尺寸（芯片 + 引脚延伸 + 最小边距）
  const svgPadding = 10 // 最小边距，减少空白
  const svgSize = QFN_SIZE + pinLength * 2 + svgPadding * 2
  
  // 芯片中心位置（在 SVG 中）- 必须在组件顶部定义
  const chipCenterX = svgSize / 2
  const chipCenterY = svgSize / 2
  const chipSizeInSVG = QFN_SIZE
  
  // 调试日志
  React.useEffect(() => {
    console.log('[ESP32S3QFN] Total pins:', pins.length)
    console.log('[ESP32S3QFN] Pins with qfnPosition:', pins.filter(p => p.qfnPosition).length)
    const pinsWithPosition = pins.filter(p => p.qfnPosition)
    console.log('[ESP32S3QFN] Sample pins with position:', pinsWithPosition.slice(0, 5).map(p => ({
      name: p.name,
      qfnPosition: p.qfnPosition
    })))
  }, [pins])
  
  // 按边分组引脚
  const pinsBySide = {
    top: pins.filter(p => p.qfnPosition?.side === 'top').sort((a, b) => (a.qfnPosition?.index || 0) - (b.qfnPosition?.index || 0)),
    right: pins.filter(p => p.qfnPosition?.side === 'right').sort((a, b) => (a.qfnPosition?.index || 0) - (b.qfnPosition?.index || 0)),
    bottom: pins.filter(p => p.qfnPosition?.side === 'bottom').sort((a, b) => (a.qfnPosition?.index || 0) - (b.qfnPosition?.index || 0)),
    left: pins.filter(p => p.qfnPosition?.side === 'left').sort((a, b) => (a.qfnPosition?.index || 0) - (b.qfnPosition?.index || 0)),
  }
  
  // 调试日志：引脚分组
  React.useEffect(() => {
    console.log('[ESP32S3QFN] Pins by side:', {
      top: pinsBySide.top.length,
      right: pinsBySide.right.length,
      bottom: pinsBySide.bottom.length,
      left: pinsBySide.left.length,
    })
    console.log('[ESP32S3QFN] Chip center:', { chipCenterX, chipCenterY, chipSizeInSVG })
    console.log('[ESP32S3QFN] Sample top pins:', pinsBySide.top.slice(0, 3).map(p => ({
      name: p.name,
      index: p.qfnPosition?.index
    })))
    console.log('[ESP32S3QFN] Sample right pins:', pinsBySide.right.slice(0, 3).map(p => ({
      name: p.name,
      index: p.qfnPosition?.index
    })))
    console.log('[ESP32S3QFN] Sample bottom pins:', pinsBySide.bottom.slice(0, 3).map(p => ({
      name: p.name,
      index: p.qfnPosition?.index
    })))
    console.log('[ESP32S3QFN] Sample left pins:', pinsBySide.left.slice(0, 3).map(p => ({
      name: p.name,
      index: p.qfnPosition?.index
    })))
  }, [pinsBySide, chipCenterX, chipCenterY, chipSizeInSVG])
  
  // 处理引脚点击
  const handlePinClick = (pinId: string) => {
    const pin = pins.find(p => p.id === pinId)
    if (pin) {
      onPinClick(pin)
    }
  }
  
  // 处理鼠标移动
  const handleMouseMove = (event: React.MouseEvent<SVGSVGElement>, pinId: string) => {
    const pin = pins.find(p => p.id === pinId)
    if (pin) {
      onPinHover(pinId)
      const rect = event.currentTarget.getBoundingClientRect()
      setTooltip({
        pin,
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      })
    }
  }
  
  // 处理鼠标离开
  const handleMouseLeave = () => {
    onPinHover(null)
    setTooltip(null)
  }
  
  // 渲染引脚
  const renderPin = (pin: PinDefinition, side: 'top' | 'right' | 'bottom' | 'left', index: number) => {
    if (!pin.qfnPosition) {
      console.warn('[ESP32S3QFN] Pin missing qfnPosition:', pin.name)
      return null
    }
    
    // 获取该边的引脚数量
    const pinsOnThisSide = pinsBySide[side].length
    
    // 计算引脚在芯片边缘的位置
    const pos = calculatePinPosition(
      side,
      index,
      pinsOnThisSide,
      chipCenterX,
      chipCenterY,
      chipSizeInSVG
    )
    
    const isSelected = selectedPin?.id === pin.id
    const isHovered = hoveredPin === pin.id
    const pinColor = getPinColor(pin, allocations, conflicts, isHovered)
    const hasConflict = conflicts.some(c => c.pins.includes(pin.id))
    const allocation = allocations.find(a => a.pinId === pin.id)
    
    // SVG 坐标（已经是正确的坐标系统）
    const svgX = pos.x
    const svgY = pos.y
    
    // 引脚位置（从芯片边缘向外延伸）
    let pinX = svgX
    let pinY = svgY
    
    // 调试日志（仅前几个引脚）
    if (index < 2) {
      console.log(`[ESP32S3QFN] Rendering ${side} pin ${pin.name} (index ${index}):`, {
        svgX,
        svgY,
        pinX,
        pinY,
        chipCenterX,
        chipCenterY,
        chipSizeInSVG,
      })
    }
    
    switch (side) {
      case 'top':
        pinY = svgY - pinLength
        break
      case 'right':
        pinX = svgX + pinLength
        break
      case 'bottom':
        pinY = svgY + pinLength
        break
      case 'left':
        pinX = svgX - pinLength
        break
    }
    
    return (
      <g key={pin.id}>
        {/* 引脚连接线 */}
        <line
          x1={svgX}
          y1={svgY}
          x2={pinX}
          y2={pinY}
          stroke="#7f8c8d"
          strokeWidth="1"
        />
        
        {/* 引脚矩形 */}
        <rect
          x={side === 'left' ? pinX - 8 : side === 'right' ? pinX : pinX - 4}
          y={side === 'top' ? pinY - 8 : side === 'bottom' ? pinY : pinY - 4}
          width={side === 'left' || side === 'right' ? 8 : 8}
          height={side === 'top' || side === 'bottom' ? 8 : 8}
          fill={pinColor}
          stroke={isSelected ? '#e74c3c' : isHovered ? '#f39c12' : '#34495e'}
          strokeWidth={isSelected ? 3 : isHovered ? 2 : 1}
          style={{ cursor: 'pointer' }}
          onClick={() => handlePinClick(pin.id)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.ownerSVGElement?.getBoundingClientRect()
            if (rect) {
              handleMouseMove(e as any, pin.id)
            }
          }}
          onMouseLeave={handleMouseLeave}
        >
          {hasConflict && (
            <title>{conflicts.filter(c => c.pins.includes(pin.id)).map(c => c.message).join('; ')}</title>
          )}
          {allocation && (
            <title>{`${pin.name}: ${allocation.pinFunction.toUpperCase()}`}</title>
          )}
          {!allocation && !hasConflict && (
            <title>{`${pin.name}: 可用`}</title>
          )}
        </rect>
        
        {/* 引脚标签 */}
        <text
          x={pinX}
          y={pinY}
          fill="#2c3e50"
          fontFamily="sans-serif"
          fontSize="10px"
          textAnchor={side === 'top' || side === 'bottom' ? 'middle' : 'middle'}
          dominantBaseline={side === 'top' || side === 'bottom' ? 'middle' : 'middle'}
          transform={`rotate(${pos.angle} ${pinX} ${pinY})`}
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          {pin.name}
        </text>
        
        {/* Strapping Pin 标记 */}
        {pin.isStrappingPin && (
          <circle
            cx={pinX + (side === 'right' ? 6 : side === 'left' ? -6 : 0)}
            cy={pinY + (side === 'top' ? -6 : side === 'bottom' ? 6 : 0)}
            r="4"
            fill="#ff6b6b"
            stroke="#fff"
            strokeWidth="1"
          />
        )}
      </g>
    )
  }
  
  return (
    <div className="flex justify-center relative w-full">
      <svg
        width={svgSize}
        height={svgSize}
        viewBox={`0 0 ${svgSize} ${svgSize}`}
        className="border border-gray-200 rounded-lg cursor-pointer bg-white shadow-md"
        style={{ maxWidth: '100%', height: 'auto', display: 'block' }}
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          {/* 芯片阴影 */}
          <filter id="chipShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="3" />
            <feOffset dx="2" dy="2" result="offsetblur" />
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.3" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        
        {/* 芯片主体（QFN 封装，正方形）- 居中显示 */}
        <rect
          x={chipCenterX - chipSizeInSVG / 2}
          y={chipCenterY - chipSizeInSVG / 2}
          width={chipSizeInSVG}
          height={chipSizeInSVG}
          fill="#2c3e50"
          stroke="#34495e"
          strokeWidth="2"
          filter="url(#chipShadow)"
        />
        
        {/* 芯片标识 */}
        <text
          x={chipCenterX}
          y={chipCenterY - 20}
          fill="#ecf0f1"
          fontFamily="sans-serif"
          fontSize="24px"
          fontWeight="bold"
          textAnchor="middle"
        >
          ESP32-S3
        </text>
        <text
          x={chipCenterX}
          y={chipCenterY + 10}
          fill="#bdc3c7"
          fontFamily="sans-serif"
          fontSize="12px"
          textAnchor="middle"
        >
          QFN-56
        </text>
        
        {/* 绘制各边的引脚 */}
        {pinsBySide.top.map((pin, index) => {
          const rendered = renderPin(pin, 'top', index)
          if (!rendered) {
            console.warn('[ESP32S3QFN] Failed to render top pin:', pin.name, index)
          }
          return rendered
        })}
        {pinsBySide.right.map((pin, index) => {
          const rendered = renderPin(pin, 'right', index)
          if (!rendered) {
            console.warn('[ESP32S3QFN] Failed to render right pin:', pin.name, index)
          }
          return rendered
        })}
        {pinsBySide.bottom.map((pin, index) => {
          const rendered = renderPin(pin, 'bottom', index)
          if (!rendered) {
            console.warn('[ESP32S3QFN] Failed to render bottom pin:', pin.name, index)
          }
          return rendered
        })}
        {pinsBySide.left.map((pin, index) => {
          const rendered = renderPin(pin, 'left', index)
          if (!rendered) {
            console.warn('[ESP32S3QFN] Failed to render left pin:', pin.name, index)
          }
          return rendered
        })}
      </svg>
      
      {/* 工具提示 */}
      {tooltip && (
        <div
          className="absolute bg-gray-900 text-white text-xs p-2 rounded shadow-lg z-10 pointer-events-none"
          style={{
            left: `${tooltip.x + 10}px`,
            top: `${tooltip.y + 10}px`,
          }}
        >
          <div className="font-bold">{tooltip.pin.name}</div>
          <div className="text-gray-300">编号: {tooltip.pin.number}</div>
          <div className="text-gray-300">类型: {tooltip.pin.type}</div>
          {tooltip.pin.isStrappingPin && (
            <div className="text-red-400">⚠️ Strapping Pin: {tooltip.pin.strappingFunction}</div>
          )}
          {tooltip.pin.busInfo && (
            <div className="text-blue-400">
              {tooltip.pin.busInfo.type.toUpperCase()} #{tooltip.pin.busInfo.busNumber}
              {tooltip.pin.busInfo.signal && ` (${tooltip.pin.busInfo.signal})`}
            </div>
          )}
          {allocations.find(a => a.pinId === tooltip.pin.id) && (
            <div className="text-green-400">
              已分配: {allocations.find(a => a.pinId === tooltip.pin.id)?.pinFunction}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default ESP32S3QFNVisualization

