import React, { useState } from 'react'
import { PinDefinition, PinAllocation, ConflictInfo } from '@/types'
import { convertToPinInfo } from '@/utils/pinLayout'

interface ChipVisualizationSVGProps {
  pins: PinDefinition[]
  allocations: PinAllocation[]
  conflicts: ConflictInfo[]
  onPinClick: (pin: PinDefinition) => void
  selectedPin: PinDefinition | null
  hoveredPin: string | null
  onPinHover: (pinId: string | null) => void
}

// 引脚转换函数已移至 @/utils/pinLayout.ts

// 获取引脚颜色
const getPinColor = (
  pin: PinDefinition,
  allocations: PinAllocation[],
  conflicts: ConflictInfo[]
): string => {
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

const ChipVisualizationSVG: React.FC<ChipVisualizationSVGProps> = ({
  pins,
  allocations,
  conflicts,
  onPinClick,
  selectedPin,
  hoveredPin,
  onPinHover,
}) => {
  const [tooltip, setTooltip] = useState<{ pin: PinDefinition; x: number; y: number } | null>(null)
  
  const pinInfos = convertToPinInfo(pins)
  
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
  
  return (
    <div className="flex justify-center relative w-full">
      <svg
        width="28.2mm"
        height="54.053mm"
        viewBox="0 0 107 201"
        className="border border-gray-200 rounded-lg cursor-pointer bg-white shadow-md"
        style={{ maxWidth: '100%', height: 'auto', minHeight: '400px' }}
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          {/* 引脚图案 */}
          <pattern id="pin-pattern" height="4.6" width="5" patternUnits="userSpaceOnUse">
            <path
              d="m3.5 2.85c0.268 1.82e-4 0.525-0.106 0.716-0.296 0.187-0.19 0.296-0.445 0.297-0.713l5.7e-4 -0.836c1.82e-4 -0.268-0.109-0.525-0.296-0.716-0.19-0.19-0.447-0.296-0.715-0.297l-3.5-0.0024-0.0019 2.85z"
              fill="#d1c479"
              strokeWidth="3.11"
            />
          </pattern>
          
          {/* LED 滤镜 */}
          <filter id="ledFilter" x="-0.8" y="-0.8" height="5.2" width="5.8">
            <feGaussianBlur stdDeviation="2" />
          </filter>
        </defs>
        
        {/* 开发板背景 */}
        <path
          d="m7.56 0c-4.19 0-7.56 3.37-7.56 7.56v181c0 4.19 3.37 7.56 7.56 7.56h91.5c4.19 0 7.56-3.37 7.56-7.56v-181c0-4.19-3.37-7.56-7.56-7.56zm1.11 2.5a6.24 6.24 0 0 1 6.24 6.24 6.24 6.24 0 0 1-6.24 6.24 6.24 6.24 0 0 1-6.24-6.24 6.24 6.24 0 0 1 6.24-6.24zm88.9 0.217a6.24 6.24 0 0 1 6.24 6.24 6.24 6.24 0 0 1-6.24 6.24 6.24 6.24 0 0 1-6.24-6.24 6.24 6.24 0 0 1 6.24-6.24z"
          fill="#1a1a1a"
          fillRule="evenodd"
        />
        
        {/* ESP32 芯片 */}
        <rect x="20" y="24.8" width="65.6" height="73.3" fill="#808080" fillRule="evenodd" />
        <text x="30" y="59" fill="#cecccb" fontFamily="sans-serif" fontSize="15px">ESP32</text>
        
        {/* 绘制引脚 */}
        {pinInfos.map((pinInfo) => {
          const pin = pins.find(p => p.id === pinInfo.pinId)
          if (!pin) return null
          
          const isSelected = selectedPin?.id === pin.id
          const isHovered = hoveredPin === pin.id
          const pinColor = getPinColor(pin, allocations, conflicts)
          const hasConflict = conflicts.some(c => c.pins.includes(pin.id))
          const allocation = allocations.find(a => a.pinId === pin.id)
          
          return (
            <g key={pinInfo.pinId}>
              {/* 引脚连接线 */}
              <line
                x1={pinInfo.x}
                y1={pinInfo.y}
                x2={pinInfo.x + (pinInfo.x < 50 ? -10 : 10)}
                y2={pinInfo.y}
                stroke="#7f8c8d"
                strokeWidth="1"
              />
              
              {/* 引脚圆圈 */}
              <circle
                cx={pinInfo.x}
                cy={pinInfo.y}
                r={isSelected ? 4 : 3}
                fill={pinColor}
                stroke={isSelected ? '#e74c3c' : isHovered ? '#f39c12' : '#34495e'}
                strokeWidth={isSelected ? 2 : isHovered ? 1.5 : 1}
                style={{ cursor: 'pointer' }}
                onClick={() => handlePinClick(pinInfo.pinId)}
                onMouseMove={(e) => handleMouseMove(e, pinInfo.pinId)}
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
              </circle>
              
              {/* 引脚标签 - 参考 wokwi-elements 的文本样式 */}
              <text
                x={pinInfo.x}
                y={pinInfo.y - 6}
                fill="#ffffff"
                fontFamily="sans-serif"
                fontSize="3.72px"
                textAnchor={pinInfo.x < 50 ? 'end' : 'start'}
                transform={pinInfo.x < 50 ? `rotate(270 ${pinInfo.x} ${pinInfo.y})` : `rotate(270 ${pinInfo.x} ${pinInfo.y})`}
                style={{ pointerEvents: 'none', userSelect: 'none' }}
              >
                {pinInfo.name}
              </text>
            </g>
          )
        })}
        
        {/* USB 连接器 */}
        <path
          d="m66.4 197 1.06 2.24c0.0651 0.142 0.0731 0.302 0.0207 0.448-0.0525 0.147-0.16 0.266-0.301 0.332-0.14 0.0665-0.302 0.0744-0.448 0.022-0.146-0.0525-0.266-0.16-0.332-0.301l-0.724-1.54-3e-3 0.207c-6e-3 0.488-0.206 0.955-0.556 1.3-0.35 0.342-0.821 0.529-1.31 0.522l-22.2-0.29c-0.489-6e-3 -0.955-0.206-1.3-0.556-0.341-0.35-0.529-0.821-0.522-1.31l3e-3 -0.207-0.764 1.52c-0.0701 0.14-0.192 0.244-0.34 0.292-0.147 0.0486-0.307 0.0365-0.446-0.0336l-1e-3 -1e-5c-0.138-0.0701-0.244-0.192-0.292-0.34-0.0486-0.147-0.0365-0.307 0.0336-0.447l1.11-2.21-0.602-8e-3 0.269-20.6 28.2 0.369-0.269 20.6z"
          fill="#cecccb"
          strokeWidth="1.26"
        />
        
        {/* 天线 */}
        <path
          d="m24.3 22.1v-18.8h8v11.5h10.2v-11h8.5v10.5h10v-10.5h17.8v20.2"
          fill="none"
          stroke="#4f4c48"
          strokeWidth="1px"
        />
        <path d="m69.7 4.16v19.5" fill="none" stroke="#4f4c48" strokeWidth="1px" />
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

export default ChipVisualizationSVG

