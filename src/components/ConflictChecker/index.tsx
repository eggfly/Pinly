import React, { useState, useEffect } from 'react'
import { Card, List, Alert, Typography, Space, Button, Tag, Tooltip, Badge, Collapse } from 'antd'
import { 
  WarningOutlined, 
  CheckCircleOutlined, 
  ExclamationCircleOutlined,
  CloseCircleOutlined,
  InfoCircleOutlined,
  ReloadOutlined 
} from '@ant-design/icons'
import { usePinStore } from '@/stores/usePinStore'
import { ConflictInfo, ConflictType } from '@/types'
import { getConflictStats } from '@/utils/conflictChecker'

const { Title, Text } = Typography
const { Panel } = Collapse

const ConflictChecker: React.FC = () => {
  const { conflicts, allocations, selectedMCU } = usePinStore()
  const [selectedConflict, setSelectedConflict] = useState<string | null>(null)
  
  // 获取冲突统计
  const stats = getConflictStats(conflicts)
  
  // 按严重程度分组冲突
  const conflictsBySeverity = {
    critical: conflicts.filter(c => c.severity === 'critical'),
    high: conflicts.filter(c => c.severity === 'high'),
    medium: conflicts.filter(c => c.severity === 'medium'),
    low: conflicts.filter(c => c.severity === 'low'),
  }

  // 按类型分组冲突
  const conflictsByType = conflicts.reduce((acc, conflict) => {
    if (!acc[conflict.type]) {
      acc[conflict.type] = []
    }
    acc[conflict.type].push(conflict)
    return acc
  }, {} as Record<string, ConflictInfo[]>)

  // 获取严重程度颜色
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'red'
      case 'high':
        return 'red'
      case 'medium':
        return 'orange'
      case 'low':
        return 'blue'
      default:
        return 'default'
    }
  }

  // 获取严重程度图标
  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <CloseCircleOutlined />
      case 'high':
        return <ExclamationCircleOutlined />
      case 'medium':
        return <WarningOutlined />
      case 'low':
        return <InfoCircleOutlined />
      default:
        return <InfoCircleOutlined />
    }
  }

  // 获取冲突类型描述
  const getConflictTypeDescription = (type: ConflictType) => {
    switch (type) {
      case ConflictType.PIN_CONFLICT:
        return '引脚冲突'
      case ConflictType.FUNCTION_CONFLICT:
        return '功能冲突'
      case ConflictType.VOLTAGE_CONFLICT:
        return '电压冲突'
      case ConflictType.CURRENT_CONFLICT:
        return '电流冲突'
      case ConflictType.ELECTRICAL_CONFLICT:
        return '电气冲突'
      default:
        return '未知冲突'
    }
  }

  // 处理冲突解决
  const handleResolveConflict = (conflictId: string) => {
    // 这里可以实现冲突解决逻辑
    console.log('Resolving conflict:', conflictId)
  }

  // 渲染冲突项
  const renderConflictItem = (conflict: ConflictInfo) => (
    <List.Item
      key={`${conflict.type}-${conflict.pins.join('-')}`}
      className={`p-4 border-l-4 ${
        conflict.severity === 'critical' ? 'border-red-500 bg-red-50' :
        conflict.severity === 'high' ? 'border-red-400 bg-red-25' :
        conflict.severity === 'medium' ? 'border-orange-400 bg-orange-25' :
        'border-blue-400 bg-blue-25'
      }`}
      actions={[
        <Button 
          key="resolve" 
          type="primary" 
          size="small"
          onClick={() => handleResolveConflict(`${conflict.type}-${conflict.pins.join('-')}`)}
        >
          解决
        </Button>
      ]}
    >
      <List.Item.Meta
        avatar={
          <Badge 
            count={conflict.pins.length} 
            size="small"
            style={{ backgroundColor: getSeverityColor(conflict.severity) }}
          >
            <div className="text-2xl">
              {getSeverityIcon(conflict.severity)}
            </div>
          </Badge>
        }
        title={
          <div className="flex items-center space-x-2">
            <Tag color={getSeverityColor(conflict.severity)}>
              {conflict.severity.toUpperCase()}
            </Tag>
            <Tag color="blue">
              {getConflictTypeDescription(conflict.type)}
            </Tag>
          </div>
        }
        description={
          <div className="space-y-2">
            <Text>{conflict.message}</Text>
            {conflict.suggestion && (
              <Alert
                message="建议"
                description={conflict.suggestion}
                type="info"
                showIcon
                size="small"
                className="mt-2"
              />
            )}
            <div className="flex flex-wrap gap-1">
              {conflict.pins.map(pinId => (
                <Tag key={pinId} size="small">
                  {pinId}
                </Tag>
              ))}
            </div>
          </div>
        }
      />
    </List.Item>
  )

  return (
    <div className="space-y-6">
      {/* 头部控制区 */}
      <Card>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div>
            <Title level={2} className="!mb-2">冲突检查器</Title>
            <Text type="secondary">
              检测和解决引脚分配冲突
            </Text>
          </div>
          
          <Space>
            <Button 
              icon={<ReloadOutlined />} 
              onClick={() => window.location.reload()}
            >
              重新检查
            </Button>
          </Space>
        </div>
      </Card>

      {/* 统计信息 */}
      <Card>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-600">
              {stats.total}
            </div>
            <div className="text-sm text-gray-500">总冲突数</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">
              {stats.critical + stats.high}
            </div>
            <div className="text-sm text-gray-500">严重冲突</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">
              {stats.medium}
            </div>
            <div className="text-sm text-gray-500">中等冲突</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {stats.low}
            </div>
            <div className="text-sm text-gray-500">轻微冲突</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {allocations.length}
            </div>
            <div className="text-sm text-gray-500">已分配引脚</div>
          </div>
        </div>
      </Card>

      {/* 冲突概览 */}
      {conflicts.length === 0 ? (
        <Card>
          <div className="text-center py-8">
            <CheckCircleOutlined className="text-6xl text-green-500 mb-4" />
            <Title level={3} className="text-green-600">无冲突</Title>
            <Text type="secondary">
              当前引脚分配没有检测到任何冲突
            </Text>
          </div>
        </Card>
      ) : (
        <>
          {/* 按严重程度分组 */}
          <Card title="按严重程度分组">
            <Collapse defaultActiveKey={['critical', 'high']}>
              {Object.entries(conflictsBySeverity).map(([severity, conflicts]) => {
                if (conflicts.length === 0) return null
                
                return (
                  <Panel
                    key={severity}
                    header={
                      <div className="flex items-center space-x-2">
                        {getSeverityIcon(severity)}
                        <span className="capitalize">{severity}</span>
                        <Badge count={conflicts.length} size="small" />
                      </div>
                    }
                    extra={
                      <Tag color={getSeverityColor(severity)}>
                        {conflicts.length} 个
                      </Tag>
                    }
                  >
                    <List
                      dataSource={conflicts}
                      renderItem={renderConflictItem}
                      split={false}
                    />
                  </Panel>
                )
              })}
            </Collapse>
          </Card>

          {/* 按类型分组 */}
          <Card title="按冲突类型分组">
            <Collapse>
              {Object.entries(conflictsByType).map(([type, conflicts]) => (
                <Panel
                  key={type}
                  header={
                    <div className="flex items-center space-x-2">
                      <span>{getConflictTypeDescription(type as ConflictType)}</span>
                      <Badge count={conflicts.length} size="small" />
                    </div>
                  }
                  extra={
                    <Tag color="blue">
                      {conflicts.length} 个
                    </Tag>
                  }
                >
                  <List
                    dataSource={conflicts}
                    renderItem={renderConflictItem}
                    split={false}
                  />
                </Panel>
              ))}
            </Collapse>
          </Card>
        </>
      )}

      {/* 解决建议 */}
      {conflicts.length > 0 && (
        <Card title="解决建议">
          <div className="space-y-4">
            <Alert
              message="冲突解决指南"
              description="请按照以下步骤解决引脚分配冲突："
              type="info"
              showIcon
            />
            
            <div className="space-y-2">
              <div className="flex items-start space-x-2">
                <div className="w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-sm font-bold">1</div>
                <div>
                  <Text strong>检查严重冲突</Text>
                  <div className="text-sm text-gray-600">
                    优先解决红色标记的严重冲突，这些冲突可能导致硬件损坏
                  </div>
                </div>
              </div>
              
              <div className="flex items-start space-x-2">
                <div className="w-6 h-6 bg-orange-500 text-white rounded-full flex items-center justify-center text-sm font-bold">2</div>
                <div>
                  <Text strong>解决功能冲突</Text>
                  <div className="text-sm text-gray-600">
                    确保每个通信协议（UART、I2C、SPI）都有足够的引脚支持
                  </div>
                </div>
              </div>
              
              <div className="flex items-start space-x-2">
                <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold">3</div>
                <div>
                  <Text strong>验证电气特性</Text>
                  <div className="text-sm text-gray-600">
                    检查电压和电流兼容性，确保不会超出引脚限制
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}

export default ConflictChecker
