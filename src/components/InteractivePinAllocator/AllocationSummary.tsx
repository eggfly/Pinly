import React from 'react'
import { Modal, Table, Tag, Typography, Space, Button, Row, Col, Statistic } from 'antd'
import { DownloadOutlined, PrinterOutlined, CloseOutlined } from '@ant-design/icons'
import { PinAllocation, ConflictInfo, PinFunction } from '@/types'

const { Title, Text } = Typography

interface AllocationSummaryProps {
  allocations: PinAllocation[]
  conflicts: ConflictInfo[]
  onClose: () => void
}

const AllocationSummary: React.FC<AllocationSummaryProps> = ({
  allocations,
  conflicts,
  onClose
}) => {
  // 获取功能统计
  const getFunctionStats = () => {
    const stats = new Map<PinFunction, number>()
    allocations.forEach(allocation => {
      const count = stats.get(allocation.pinFunction) || 0
      stats.set(allocation.pinFunction, count + 1)
    })
    return Array.from(stats.entries()).map(([func, count]) => ({ func, count }))
  }

  // 获取冲突统计
  const getConflictStats = () => {
    const stats = {
      total: conflicts.length,
      critical: conflicts.filter(c => c.severity === 'critical').length,
      high: conflicts.filter(c => c.severity === 'high').length,
      medium: conflicts.filter(c => c.severity === 'medium').length,
      low: conflicts.filter(c => c.severity === 'low').length,
    }
    return stats
  }

  // 表格列定义
  const columns = [
    {
      title: '引脚ID',
      dataIndex: 'pinId',
      key: 'pinId',
      width: 100,
    },
    {
      title: '分配功能',
      dataIndex: 'pinFunction',
      key: 'pinFunction',
      width: 120,
      render: (pinFunction: PinFunction) => (
        <Tag color={getFunctionColor(pinFunction)}>
          {pinFunction.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: '自定义名称',
      dataIndex: 'customName',
      key: 'customName',
      width: 150,
      render: (name: string) => name || '-',
    },
    {
      title: '备注',
      dataIndex: 'notes',
      key: 'notes',
      render: (notes: string) => notes || '-',
    },
    {
      title: '状态',
      key: 'status',
      width: 100,
      render: (record: PinAllocation) => {
        const pinConflicts = conflicts.filter(c => c.pins.includes(record.pinId))
        if (pinConflicts.length > 0) {
          return <Tag color="red">冲突</Tag>
        }
        return <Tag color="green">正常</Tag>
      },
    },
  ]

  // 获取功能颜色
  const getFunctionColor = (pinFunction: PinFunction) => {
    switch (pinFunction) {
      case 'gpio': return 'blue'
      case 'uart': return 'green'
      case 'spi': return 'purple'
      case 'i2c': return 'orange'
      case 'adc': return 'pink'
      case 'pwm': return 'cyan'
      case 'vcc': return 'red'
      case 'gnd': return 'default'
      default: return 'blue'
    }
  }

  // 导出功能
  const handleExport = (format: 'csv' | 'json') => {
    if (format === 'csv') {
      const csvContent = [
        '引脚ID,分配功能,自定义名称,备注,状态',
        ...allocations.map(allocation => {
          const pinConflicts = conflicts.filter(c => c.pins.includes(allocation.pinId))
          const status = pinConflicts.length > 0 ? '冲突' : '正常'
          return `${allocation.pinId},${allocation.pinFunction},${allocation.customName || ''},${allocation.notes || ''},${status}`
        }).join('\n')
      ].join('\n')

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `pin_allocations_${new Date().toISOString().split('T')[0]}.csv`
      link.click()
    } else if (format === 'json') {
      const jsonContent = JSON.stringify({
        allocations,
        conflicts,
        timestamp: new Date().toISOString(),
        summary: {
          totalAllocations: allocations.length,
          totalConflicts: conflicts.length,
          functionStats: getFunctionStats(),
          conflictStats: getConflictStats()
        }
      }, null, 2)

      const blob = new Blob([jsonContent], { type: 'application/json' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `pin_allocations_${new Date().toISOString().split('T')[0]}.json`
      link.click()
    }
  }

  const functionStats = getFunctionStats()
  const conflictStats = getConflictStats()

  return (
    <Modal
      title="引脚分配汇总"
      open={true}
      onCancel={onClose}
      width={1000}
      footer={[
        <Button key="close" onClick={onClose}>
          关闭
        </Button>,
        <Button 
          key="export-csv" 
          icon={<DownloadOutlined />}
          onClick={() => handleExport('csv')}
        >
          导出CSV
        </Button>,
        <Button 
          key="export-json" 
          icon={<DownloadOutlined />}
          onClick={() => handleExport('json')}
        >
          导出JSON
        </Button>,
        <Button 
          key="print" 
          icon={<PrinterOutlined />}
          onClick={() => window.print()}
        >
          打印
        </Button>,
      ]}
    >
      <div className="space-y-6">
        {/* 统计信息 */}
        <Row gutter={16}>
          <Col span={6}>
            <Statistic
              title="总分配数"
              value={allocations.length}
              valueStyle={{ color: '#1890ff' }}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="冲突数量"
              value={conflictStats.total}
              valueStyle={{ color: conflictStats.total > 0 ? '#ff4d4f' : '#52c41a' }}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="严重冲突"
              value={conflictStats.critical + conflictStats.high}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="功能类型"
              value={functionStats.length}
              valueStyle={{ color: '#722ed1' }}
            />
          </Col>
        </Row>

        {/* 功能统计 */}
        <Card title="功能分配统计" size="small">
          <div className="flex flex-wrap gap-2">
            {functionStats.map(({ func, count }) => (
              <Tag key={func} color={getFunctionColor(func)}>
                {func.toUpperCase()}: {count}
              </Tag>
            ))}
          </div>
        </Card>

        {/* 冲突统计 */}
        {conflictStats.total > 0 && (
          <Card title="冲突统计" size="small">
            <Row gutter={16}>
              <Col span={6}>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {conflictStats.critical}
                  </div>
                  <div className="text-sm text-gray-500">严重</div>
                </div>
              </Col>
              <Col span={6}>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {conflictStats.high}
                  </div>
                  <div className="text-sm text-gray-500">高</div>
                </div>
              </Col>
              <Col span={6}>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-600">
                    {conflictStats.medium}
                  </div>
                  <div className="text-sm text-gray-500">中</div>
                </div>
              </Col>
              <Col span={6}>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {conflictStats.low}
                  </div>
                  <div className="text-sm text-gray-500">低</div>
                </div>
              </Col>
            </Row>
          </Card>
        )}

        {/* 分配详情表格 */}
        <Card title="分配详情" size="small">
          <Table
            columns={columns}
            dataSource={allocations}
            rowKey="pinId"
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) => 
                `第 ${range[0]}-${range[1]} 条，共 ${total} 条`
            }}
            size="small"
          />
        </Card>
      </div>
    </Modal>
  )
}

export default AllocationSummary
