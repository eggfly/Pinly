import React, { useState } from 'react'
import { Card, Select, Table, Tag, Typography, Space, Button, Tooltip, Badge } from 'antd'
import { DownloadOutlined, PrinterOutlined } from '@ant-design/icons'
import { usePinStore } from '@/stores/usePinStore'
import { PinFunction } from '@/types'
import { getMCUPins } from '@/utils/conflictChecker'

const { Title, Text } = Typography
const { Option } = Select

const PinViewer: React.FC = () => {
  const { selectedMCU, allocations, conflicts } = usePinStore()
  const [viewMode, setViewMode] = useState<'all' | 'allocated' | 'available' | 'conflict'>('all')
  
  // 获取当前MCU的引脚定义
  const pins = getMCUPins(selectedMCU)
  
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

  // 过滤引脚
  const filteredPins = pins.filter(pin => {
    const { status } = getPinStatus(pin.id)
    switch (viewMode) {
      case 'allocated':
        return status === 'allocated'
      case 'available':
        return status === 'available'
      case 'conflict':
        return status === 'conflict'
      default:
        return true
    }
  })

  // 表格列定义
  const columns = [
    {
      title: '引脚名称',
      dataIndex: 'name',
      key: 'name',
      width: 100,
      render: (name: string, record: any) => (
        <div className="flex items-center space-x-2">
          <Text strong>{name}</Text>
          <Text type="secondary" className="text-xs">
            #{record.number}
          </Text>
        </div>
      ),
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (type: string) => (
        <Tag color={getPinTypeColor(type)}>
          {type.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: '支持功能',
      dataIndex: 'functions',
      key: 'functions',
      width: 200,
      render: (functions: PinFunction[]) => (
        <div className="flex flex-wrap gap-1">
          {functions.slice(0, 3).map(func => (
            <Tag key={func} color={getFunctionColor(func)}>
              {func.toUpperCase()}
            </Tag>
          ))}
          {functions.length > 3 && (
            <Tag>+{functions.length - 3}</Tag>
          )}
        </div>
      ),
    },
    {
      title: '电气特性',
      key: 'electrical',
      width: 150,
      render: (record: any) => (
        <div className="space-y-1">
          {record.voltage && (
            <div>
              <Text type="secondary" className="text-xs">
                电压: {record.voltage}V
              </Text>
            </div>
          )}
          {record.current && (
            <div>
              <Text type="secondary" className="text-xs">
                电流: {record.current}mA
              </Text>
            </div>
          )}
        </div>
      ),
    },
    {
      title: '当前分配',
      key: 'allocation',
      width: 150,
      render: (record: any) => {
        const { allocation, conflicts } = getPinStatus(record.id)
        
        if (conflicts.length > 0) {
          return (
            <div className="space-y-1">
              <Badge count={conflicts.length} size="small">
                <Tag color="red">冲突</Tag>
              </Badge>
              <div>
                <Text type="secondary" className="text-xs">
                  {conflicts[0].message}
                </Text>
              </div>
            </div>
          )
        } else if (allocation) {
          return (
            <div className="space-y-1">
              <Tag color={getFunctionColor(allocation.pinFunction)}>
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
          )
        } else {
          return <Tag color="default">未分配</Tag>
        }
      },
    },
    {
      title: '状态',
      key: 'status',
      width: 100,
      render: (record: any) => {
        const { status } = getPinStatus(record.id)
        
        switch (status) {
          case 'conflict':
            return (
              <Tooltip title="存在冲突">
                <Tag color="red" icon={<Badge count="!" />}>
                  冲突
                </Tag>
              </Tooltip>
            )
          case 'allocated':
            return (
              <Tag color="green">
                已分配
              </Tag>
            )
          default:
            return (
              <Tag color="default">
                可用
              </Tag>
            )
        }
      },
    },
  ]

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

  // 获取功能颜色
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

  // 导出功能
  const handleExport = () => {
    const data = filteredPins.map(pin => {
      const { allocation, conflicts } = getPinStatus(pin.id)
      return {
        引脚名称: pin.name,
        引脚编号: pin.number,
        类型: pin.type,
        支持功能: pin.functions.join(', '),
        电压: pin.voltage || 'N/A',
        电流: pin.current || 'N/A',
        当前分配: allocation?.pinFunction || '未分配',
        自定义名称: allocation?.customName || '',
        状态: conflicts.length > 0 ? '冲突' : allocation ? '已分配' : '可用',
        冲突信息: conflicts.map(c => c.message).join('; ')
      }
    })

    const csvContent = [
      Object.keys(data[0]).join(','),
      ...data.map(row => Object.values(row).map(val => `"${val}"`).join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${selectedMCU}_pins_${new Date().toISOString().split('T')[0]}.csv`
    link.click()
  }

  return (
    <div className="space-y-6">
      {/* 头部控制区 */}
      <Card>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div>
            <Title level={2} className="!mb-2">引脚查看器</Title>
            <Text type="secondary">
              查看和导出引脚分配信息
            </Text>
          </div>
          
          <Space wrap>
            <Select
              value={viewMode}
              onChange={setViewMode}
              style={{ width: 150 }}
              placeholder="选择查看模式"
            >
              <Option value="all">全部引脚</Option>
              <Option value="allocated">已分配</Option>
              <Option value="available">可用引脚</Option>
              <Option value="conflict">冲突引脚</Option>
            </Select>
            
            <Button 
              icon={<DownloadOutlined />} 
              onClick={handleExport}
            >
              导出CSV
            </Button>
            
            <Button 
              icon={<PrinterOutlined />} 
              onClick={() => window.print()}
            >
              打印
            </Button>
          </Space>
        </div>
      </Card>

      {/* 统计信息 */}
      <Card>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {pins.length}
            </div>
            <div className="text-sm text-gray-500">总引脚数</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {allocations.length}
            </div>
            <div className="text-sm text-gray-500">已分配</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-600">
              {pins.length - allocations.length}
            </div>
            <div className="text-sm text-gray-500">可用</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">
              {conflicts.length}
            </div>
            <div className="text-sm text-gray-500">冲突</div>
          </div>
        </div>
      </Card>

      {/* 引脚表格 */}
      <Card>
        <div className="flex justify-between items-center mb-4">
          <Title level={4} className="!mb-0">
            {selectedMCU.toUpperCase()} 引脚详情
            <Text type="secondary" className="ml-2">
              ({filteredPins.length} 个引脚)
            </Text>
          </Title>
        </div>
        
        <Table
          columns={columns}
          dataSource={filteredPins}
          rowKey="id"
          pagination={{
            pageSize: 20,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => 
              `第 ${range[0]}-${range[1]} 条，共 ${total} 条`
          }}
          scroll={{ x: 800 }}
          size="small"
        />
      </Card>
    </div>
  )
}

export default PinViewer
