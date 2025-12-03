import React, { useRef, useEffect } from 'react'
import { PinDefinition, PinAllocation, ConflictInfo } from '@/types'

interface ChipVisualizationProps {
  pins: PinDefinition[]
  allocations: PinAllocation[]
  conflicts: ConflictInfo[]
  onPinClick: (pin: PinDefinition) => void
  selectedPin: PinDefinition | null
  hoveredPin: string | null
  onPinHover: (pinId: string | null) => void
}

const ChipVisualization: React.FC<ChipVisualizationProps> = ({
  pins,
  allocations,
  conflicts,
  onPinClick,
  selectedPin,
  hoveredPin,
  onPinHover
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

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

  // 获取引脚颜色 - 根据ESP32-S3专业图例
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

  // 绘制芯片
  const drawChip = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const centerX = width / 2
    const centerY = height / 2

    // 清空画布
    ctx.clearRect(0, 0, width, height)

    // 绘制芯片主体 - 45度旋转的正方形，类似ESP32-S3
    const chipSize = 120
    const chipX = centerX - chipSize / 2
    const chipY = centerY - chipSize / 2
    
    // 绘制芯片阴影
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)'
    ctx.fillRect(chipX + 3, chipY + 3, chipSize, chipSize)
    
    // 绘制芯片主体 - 深灰色
    ctx.fillStyle = '#2c3e50'
    ctx.strokeStyle = '#34495e'
    ctx.lineWidth = 2
    ctx.fillRect(chipX, chipY, chipSize, chipSize)
    ctx.strokeRect(chipX, chipY, chipSize, chipSize)

    // 绘制芯片标识
    ctx.fillStyle = '#ecf0f1'
    ctx.font = 'bold 18px Arial'
    ctx.textAlign = 'center'
    ctx.fillText('ESP32-S3', centerX, centerY - 10)
    
    ctx.font = '10px Arial'
    ctx.fillStyle = '#bdc3c7'
    ctx.fillText('Pin Planner', centerX, centerY + 8)
    
    // 绘制WiFi图标
    ctx.strokeStyle = '#3498db'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(centerX + 30, centerY - 20, 8, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(centerX + 30, centerY - 20, 12, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(centerX + 30, centerY - 20, 16, 0, Math.PI * 2)
    ctx.stroke()

    // 绘制引脚 - 根据ESP32-S3布局
    const pinRadius = 6
    const pinSpacing = 15
    const pinsPerSide = 12

    // 左侧引脚 (Pins 1-12)
    for (let i = 0; i < pinsPerSide; i++) {
      const pin = pins[i]
      if (!pin) continue

      const x = centerX - chipSize/2 - pinRadius - 5
      const y = centerY - chipSize/2 + 20 + i * pinSpacing
      
      const color = getPinColor(pin)
      const isSelected = selectedPin?.id === pin.id
      const isHovered = hoveredPin === pin.id
      
      // 绘制引脚连接线
      ctx.strokeStyle = '#7f8c8d'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(x + pinRadius, y)
      ctx.lineTo(x + pinRadius + 10, y)
      ctx.stroke()
      
      // 绘制引脚
      ctx.beginPath()
      ctx.arc(x, y, pinRadius, 0, 2 * Math.PI)
      ctx.fillStyle = color
      ctx.fill()
      
      // 引脚边框
      ctx.strokeStyle = '#34495e'
      ctx.lineWidth = 1
      ctx.stroke()
      
      // 选中状态
      if (isSelected) {
        ctx.strokeStyle = '#e74c3c'
        ctx.lineWidth = 3
        ctx.stroke()
      }
      
      // 悬停状态
      if (isHovered) {
        ctx.strokeStyle = '#f39c12'
        ctx.lineWidth = 2
        ctx.stroke()
      }
      
      // 引脚标签
      ctx.fillStyle = '#2c3e50'
      ctx.font = 'bold 9px Arial'
      ctx.textAlign = 'right'
      ctx.fillText(pin.name, x - pinRadius - 8, y + 2)
      
      // 引脚编号
      ctx.fillStyle = '#7f8c8d'
      ctx.font = '8px Arial'
      ctx.fillText(`#${pin.number}`, x - pinRadius - 8, y + 12)
    }

    // 右侧引脚 (Pins 37-48)
    for (let i = 0; i < pinsPerSide; i++) {
      const pin = pins[i + pinsPerSide]
      if (!pin) continue

      const x = centerX + chipSize/2 + pinRadius + 5
      const y = centerY - chipSize/2 + 20 + i * pinSpacing
      
      const color = getPinColor(pin)
      const isSelected = selectedPin?.id === pin.id
      const isHovered = hoveredPin === pin.id
      
      // 绘制引脚连接线
      ctx.strokeStyle = '#7f8c8d'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(x - pinRadius, y)
      ctx.lineTo(x - pinRadius - 10, y)
      ctx.stroke()
      
      // 绘制引脚
      ctx.beginPath()
      ctx.arc(x, y, pinRadius, 0, 2 * Math.PI)
      ctx.fillStyle = color
      ctx.fill()
      
      // 引脚边框
      ctx.strokeStyle = '#34495e'
      ctx.lineWidth = 1
      ctx.stroke()
      
      // 选中状态
      if (isSelected) {
        ctx.strokeStyle = '#e74c3c'
        ctx.lineWidth = 3
        ctx.stroke()
      }
      
      // 悬停状态
      if (isHovered) {
        ctx.strokeStyle = '#f39c12'
        ctx.lineWidth = 2
        ctx.stroke()
      }
      
      // 引脚标签
      ctx.fillStyle = '#2c3e50'
      ctx.font = 'bold 9px Arial'
      ctx.textAlign = 'left'
      ctx.fillText(pin.name, x + pinRadius + 8, y + 2)
      
      // 引脚编号
      ctx.fillStyle = '#7f8c8d'
      ctx.font = '8px Arial'
      ctx.fillText(`#${pin.number}`, x + pinRadius + 8, y + 12)
    }

    // 顶部引脚 (Pins 25-36)
    for (let i = 0; i < 6; i++) {
      const pin = pins[i + pinsPerSide * 2]
      if (!pin) continue

      const x = centerX - chipSize/2 + 20 + i * pinSpacing
      const y = centerY - chipSize/2 - pinRadius - 5
      
      const color = getPinColor(pin)
      const isSelected = selectedPin?.id === pin.id
      const isHovered = hoveredPin === pin.id
      
      // 绘制引脚连接线
      ctx.strokeStyle = '#7f8c8d'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(x, y + pinRadius)
      ctx.lineTo(x, y + pinRadius + 10)
      ctx.stroke()
      
      // 绘制引脚
      ctx.beginPath()
      ctx.arc(x, y, pinRadius, 0, 2 * Math.PI)
      ctx.fillStyle = color
      ctx.fill()
      
      // 引脚边框
      ctx.strokeStyle = '#34495e'
      ctx.lineWidth = 1
      ctx.stroke()
      
      // 选中状态
      if (isSelected) {
        ctx.strokeStyle = '#e74c3c'
        ctx.lineWidth = 3
        ctx.stroke()
      }
      
      // 悬停状态
      if (isHovered) {
        ctx.strokeStyle = '#f39c12'
        ctx.lineWidth = 2
        ctx.stroke()
      }
      
      // 引脚标签
      ctx.fillStyle = '#2c3e50'
      ctx.font = 'bold 9px Arial'
      ctx.textAlign = 'center'
      ctx.fillText(pin.name, x, y - pinRadius - 8)
      
      // 引脚编号
      ctx.fillStyle = '#7f8c8d'
      ctx.font = '8px Arial'
      ctx.fillText(`#${pin.number}`, x, y - pinRadius - 18)
    }

    // 底部引脚 (Pins 13-24)
    for (let i = 0; i < 6; i++) {
      const pin = pins[i + pinsPerSide * 2 + 6]
      if (!pin) continue

      const x = centerX - chipSize/2 + 20 + i * pinSpacing
      const y = centerY + chipSize/2 + pinRadius + 5
      
      const color = getPinColor(pin)
      const isSelected = selectedPin?.id === pin.id
      const isHovered = hoveredPin === pin.id
      
      // 绘制引脚连接线
      ctx.strokeStyle = '#7f8c8d'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(x, y - pinRadius)
      ctx.lineTo(x, y - pinRadius - 10)
      ctx.stroke()
      
      // 绘制引脚
      ctx.beginPath()
      ctx.arc(x, y, pinRadius, 0, 2 * Math.PI)
      ctx.fillStyle = color
      ctx.fill()
      
      // 引脚边框
      ctx.strokeStyle = '#34495e'
      ctx.lineWidth = 1
      ctx.stroke()
      
      // 选中状态
      if (isSelected) {
        ctx.strokeStyle = '#e74c3c'
        ctx.lineWidth = 3
        ctx.stroke()
      }
      
      // 悬停状态
      if (isHovered) {
        ctx.strokeStyle = '#f39c12'
        ctx.lineWidth = 2
        ctx.stroke()
      }
      
      // 引脚标签
      ctx.fillStyle = '#2c3e50'
      ctx.font = 'bold 9px Arial'
      ctx.textAlign = 'center'
      ctx.fillText(pin.name, x, y + pinRadius + 15)
      
      // 引脚编号
      ctx.fillStyle = '#7f8c8d'
      ctx.font = '8px Arial'
      ctx.fillText(`#${pin.number}`, x, y + pinRadius + 25)
    }
  }

  // 处理鼠标点击
  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top

    // 检查是否点击了引脚
    const centerX = canvas.width / 2
    const centerY = canvas.height / 2
    const pinRadius = 8
    const pinSpacing = 20
    const pinsPerSide = 8

    // 检查左侧引脚
    for (let i = 0; i < pinsPerSide; i++) {
      const pin = pins[i]
      if (!pin) continue

      const pinX = centerX - 80 - pinRadius
      const pinY = centerY - 60 + pinSpacing + i * pinSpacing
      
      if (Math.sqrt((x - pinX) ** 2 + (y - pinY) ** 2) <= pinRadius) {
        onPinClick(pin)
        return
      }
    }

    // 检查右侧引脚
    for (let i = 0; i < pinsPerSide; i++) {
      const pin = pins[i + pinsPerSide]
      if (!pin) continue

      const pinX = centerX + 80 + pinRadius
      const pinY = centerY - 60 + pinSpacing + i * pinSpacing
      
      if (Math.sqrt((x - pinX) ** 2 + (y - pinY) ** 2) <= pinRadius) {
        onPinClick(pin)
        return
      }
    }

    // 检查顶部引脚
    for (let i = 0; i < 4; i++) {
      const pin = pins[i + pinsPerSide * 2]
      if (!pin) continue

      const pinX = centerX - 60 + i * pinSpacing
      const pinY = centerY - 60 - pinRadius
      
      if (Math.sqrt((x - pinX) ** 2 + (y - pinY) ** 2) <= pinRadius) {
        onPinClick(pin)
        return
      }
    }

    // 检查底部引脚
    for (let i = 0; i < 4; i++) {
      const pin = pins[i + pinsPerSide * 2 + 4]
      if (!pin) continue

      const pinX = centerX - 60 + i * pinSpacing
      const pinY = centerY + 60 + pinRadius
      
      if (Math.sqrt((x - pinX) ** 2 + (y - pinY) ** 2) <= pinRadius) {
        onPinClick(pin)
        return
      }
    }
  }

  // 处理鼠标移动
  const handleCanvasMouseMove = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top

    // 检查是否悬停在引脚上
    const centerX = canvas.width / 2
    const centerY = canvas.height / 2
    const pinRadius = 8
    const pinSpacing = 20
    const pinsPerSide = 8

    let foundPin = false

    // 检查所有引脚
    for (let i = 0; i < pins.length; i++) {
      const pin = pins[i]
      if (!pin) continue

      let pinX, pinY
      if (i < pinsPerSide) {
        // 左侧引脚
        pinX = centerX - 80 - pinRadius
        pinY = centerY - 60 + pinSpacing + i * pinSpacing
      } else if (i < pinsPerSide * 2) {
        // 右侧引脚
        pinX = centerX + 80 + pinRadius
        pinY = centerY - 60 + pinSpacing + (i - pinsPerSide) * pinSpacing
      } else if (i < pinsPerSide * 2 + 4) {
        // 顶部引脚
        pinX = centerX - 60 + (i - pinsPerSide * 2) * pinSpacing
        pinY = centerY - 60 - pinRadius
      } else {
        // 底部引脚
        pinX = centerX - 60 + (i - pinsPerSide * 2 - 4) * pinSpacing
        pinY = centerY + 60 + pinRadius
      }
      
      if (Math.sqrt((x - pinX) ** 2 + (y - pinY) ** 2) <= pinRadius) {
        onPinHover(pin.id)
        foundPin = true
        break
      }
    }

    if (!foundPin) {
      onPinHover(null)
    }
  }

  useEffect(() => {
    drawChip()
  }, [pins, allocations, conflicts, selectedPin, hoveredPin])

  return (
    <div className="flex justify-center">
      <canvas
        ref={canvasRef}
        width={400}
        height={300}
        className="border border-gray-200 rounded-lg cursor-pointer"
        onClick={handleCanvasClick}
        onMouseMove={handleCanvasMouseMove}
        onMouseLeave={() => onPinHover(null)}
      />
    </div>
  )
}

export default ChipVisualization
