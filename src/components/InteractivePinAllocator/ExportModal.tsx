import React, { useState, useRef } from 'react'
import { Modal, Button, Radio, Space, Typography, message, Row, Col, Card } from 'antd'
import { DownloadOutlined, PictureOutlined, FileTextOutlined, FilePdfOutlined } from '@ant-design/icons'
import { PinAllocation, ConflictInfo, MCUType } from '@/types'

const { Text } = Typography

interface ExportModalProps {
  visible: boolean
  onClose: () => void
  allocations: PinAllocation[]
  conflicts: ConflictInfo[]
  mcu: MCUType
}

const ExportModal: React.FC<ExportModalProps> = ({
  visible,
  onClose,
  allocations,
  conflicts,
  mcu
}) => {
  const [exportFormat, setExportFormat] = useState<'image' | 'csv' | 'pdf'>('image')
  const [exportQuality, setExportQuality] = useState<'high' | 'medium' | 'low'>('high')
  const [includeConflicts, setIncludeConflicts] = useState(true)
  const [includeSummary, setIncludeSummary] = useState(true)
  
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // 导出为图片
  const handleExportImage = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    // 创建高质量画布
    const scale = exportQuality === 'high' ? 2 : exportQuality === 'medium' ? 1.5 : 1
    const width = canvas.width * scale
    const height = canvas.height * scale

    const exportCanvas = document.createElement('canvas')
    exportCanvas.width = width
    exportCanvas.height = height
    const ctx = exportCanvas.getContext('2d')
    
    if (!ctx) return

    // 设置背景
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, width, height)

    // 绘制芯片布局
    drawChipLayout(ctx, width, height, scale)

    // 导出图片
    const link = document.createElement('a')
    link.download = `${mcu}_pin_layout_${new Date().toISOString().split('T')[0]}.png`
    link.href = exportCanvas.toDataURL('image/png', 1.0)
    link.click()

    message.success('图片导出成功')
  }

  // 导出为CSV
  const handleExportCSV = () => {
    const csvContent = [
      '引脚ID,引脚名称,分配功能,自定义名称,备注,状态,冲突信息',
      ...allocations.map(allocation => {
        const pinConflicts = conflicts.filter(c => c.pins.includes(allocation.pinId))
        const status = pinConflicts.length > 0 ? '冲突' : '正常'
        const conflictInfo = pinConflicts.map(c => c.message).join('; ')
        return `${allocation.pinId},${allocation.pinId},${allocation.pinFunction},${allocation.customName || ''},${allocation.notes || ''},${status},${conflictInfo}`
      }).join('\n')
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${mcu}_pin_allocations_${new Date().toISOString().split('T')[0]}.csv`
    link.click()

    message.success('CSV导出成功')
  }

  // 导出为PDF
  const handleExportPDF = () => {
    // 这里可以使用jsPDF库来生成PDF
    message.info('PDF导出功能开发中...')
  }

  // 绘制芯片布局
  const drawChipLayout = (ctx: CanvasRenderingContext2D, width: number, height: number, scale: number) => {
    const centerX = width / 2
    const centerY = height / 2

    // 绘制芯片主体
    ctx.fillStyle = '#f0f0f0'
    ctx.strokeStyle = '#d9d9d9'
    ctx.lineWidth = 2 * scale
    ctx.fillRect(centerX - 80 * scale, centerY - 60 * scale, 160 * scale, 120 * scale)
    ctx.strokeRect(centerX - 80 * scale, centerY - 60 * scale, 160 * scale, 120 * scale)

    // 绘制芯片标识
    ctx.fillStyle = '#1890ff'
    ctx.font = `bold ${16 * scale}px Arial`
    ctx.textAlign = 'center'
    ctx.fillText(mcu.toUpperCase(), centerX, centerY - 20 * scale)
    
    ctx.font = `${12 * scale}px Arial`
    ctx.fillStyle = '#666'
    ctx.fillText('Pin Planner', centerX, centerY + 5 * scale)

    // 绘制引脚
    const pinRadius = 8 * scale
    const pinSpacing = 20 * scale
    const pinsPerSide = 8

    // 绘制左侧引脚
    for (let i = 0; i < pinsPerSide; i++) {
      const x = centerX - 80 * scale - pinRadius
      const y = centerY - 60 * scale + pinSpacing + i * pinSpacing
      
      ctx.beginPath()
      ctx.arc(x, y, pinRadius, 0, 2 * Math.PI)
      ctx.fillStyle = '#d9d9d9'
      ctx.fill()
    }

    // 绘制右侧引脚
    for (let i = 0; i < pinsPerSide; i++) {
      const x = centerX + 80 * scale + pinRadius
      const y = centerY - 60 * scale + pinSpacing + i * pinSpacing
      
      ctx.beginPath()
      ctx.arc(x, y, pinRadius, 0, 2 * Math.PI)
      ctx.fillStyle = '#d9d9d9'
      ctx.fill()
    }
  }

  // 处理导出
  const handleExport = () => {
    switch (exportFormat) {
      case 'image':
        handleExportImage()
        break
      case 'csv':
        handleExportCSV()
        break
      case 'pdf':
        handleExportPDF()
        break
    }
  }

  return (
    <Modal
      title="导出引脚分配"
      open={visible}
      onCancel={onClose}
      width={600}
      footer={[
        <Button key="cancel" onClick={onClose}>
          取消
        </Button>,
        <Button 
          key="export" 
          type="primary"
          icon={<DownloadOutlined />}
          onClick={handleExport}
        >
          导出
        </Button>,
      ]}
    >
      <div className="space-y-6">
        {/* 导出格式选择 */}
        <Card title="导出格式" size="small">
          <Radio.Group 
            value={exportFormat} 
            onChange={(e) => setExportFormat(e.target.value)}
            className="w-full"
          >
            <Space direction="vertical" className="w-full">
              <Radio value="image">
                <div className="flex items-center space-x-2">
                  <PictureOutlined />
                  <div>
                    <div className="font-medium">图片 (PNG)</div>
                    <div className="text-sm text-gray-500">导出为高质量图片，适合文档和演示</div>
                  </div>
                </div>
              </Radio>
              <Radio value="csv">
                <div className="flex items-center space-x-2">
                  <FileTextOutlined />
                  <div>
                    <div className="font-medium">CSV表格</div>
                    <div className="text-sm text-gray-500">导出为表格数据，适合Excel分析</div>
                  </div>
                </div>
              </Radio>
              <Radio value="pdf">
                <div className="flex items-center space-x-2">
                  <FilePdfOutlined />
                  <div>
                    <div className="font-medium">PDF文档</div>
                    <div className="text-sm text-gray-500">导出为PDF文档，适合打印和分享</div>
                  </div>
                </div>
              </Radio>
            </Space>
          </Radio.Group>
        </Card>

        {/* 导出选项 */}
        {exportFormat === 'image' && (
          <Card title="图片选项" size="small">
            <div className="space-y-4">
              <div>
                <Text strong>图片质量</Text>
                <Radio.Group 
                  value={exportQuality} 
                  onChange={(e) => setExportQuality(e.target.value)}
                  className="ml-4"
                >
                  <Radio value="high">高 (2x)</Radio>
                  <Radio value="medium">中 (1.5x)</Radio>
                  <Radio value="low">低 (1x)</Radio>
                </Radio.Group>
              </div>
            </div>
          </Card>
        )}

        {/* 导出内容选项 */}
        <Card title="导出内容" size="small">
          <div className="space-y-2">
            <label className="flex items-center space-x-2">
              <input 
                type="checkbox" 
                checked={includeConflicts}
                onChange={(e) => setIncludeConflicts(e.target.checked)}
              />
              <span>包含冲突信息</span>
            </label>
            <label className="flex items-center space-x-2">
              <input 
                type="checkbox" 
                checked={includeSummary}
                onChange={(e) => setIncludeSummary(e.target.checked)}
              />
              <span>包含统计汇总</span>
            </label>
          </div>
        </Card>

        {/* 预览区域 */}
        <Card title="预览" size="small">
          <div className="flex justify-center">
            <canvas
              ref={canvasRef}
              width={400}
              height={300}
              className="border border-gray-200 rounded-lg"
            />
          </div>
        </Card>

        {/* 统计信息 */}
        <Card title="导出统计" size="small">
          <Row gutter={16}>
            <Col span={8}>
              <div className="text-center">
                <div className="text-lg font-bold text-blue-600">
                  {allocations.length}
                </div>
                <div className="text-sm text-gray-500">已分配引脚</div>
              </div>
            </Col>
            <Col span={8}>
              <div className="text-center">
                <div className="text-lg font-bold text-red-600">
                  {conflicts.length}
                </div>
                <div className="text-sm text-gray-500">冲突数量</div>
              </div>
            </Col>
            <Col span={8}>
              <div className="text-center">
                <div className="text-lg font-bold text-green-600">
                  {new Set(allocations.map(a => a.pinFunction)).size}
                </div>
                <div className="text-sm text-gray-500">功能类型</div>
              </div>
            </Col>
          </Row>
        </Card>
      </div>
    </Modal>
  )
}

export default ExportModal
