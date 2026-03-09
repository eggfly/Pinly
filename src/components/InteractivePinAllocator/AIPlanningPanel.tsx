/**
 * AI规划面板组件
 * 集成到交互式引脚分配器中，提供AI辅助规划功能
 */

import React, { useState } from 'react';
import {
  Card,
  Input,
  Button,
  Space,
  Typography,
  Alert,
  Spin,
  Select,
  Form,
  Collapse,
  Tag,
  message,
  Divider,
} from 'antd';
import {
  RobotOutlined,
  ThunderboltOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { getChip, getAllChipMetadata } from '@/core/registry';
import { PinPlanningRequest, PinPlanningResult } from '@/services/ai-pin-planner';
import { LLMProvider } from '@/services/llm/types';
import { LLMFactory } from '@/services/llm/llm-factory';
import { PinAllocation as CorePinAllocation } from '@/core/types';
import { PinAllocation, MCUType } from '@/types';
import { IChip } from '@/core/types';

const { TextArea } = Input;
const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { Panel } = Collapse;

interface AIPlanningPanelProps {
  selectedMCU: MCUType;
  currentAllocations: PinAllocation[];
  onApplyAllocations: (allocations: CorePinAllocation[]) => void;
}

const AIPlanningPanel: React.FC<AIPlanningPanelProps> = ({
  selectedMCU,
  currentAllocations,
  onApplyAllocations,
}) => {
  const [loading, setLoading] = useState(false);
  const [planningResult, setPlanningResult] = useState<PinPlanningResult | null>(null);
  const [llmProvider, setLlmProvider] = useState<LLMProvider>(LLMFactory.getDefaultProvider());
  const [form] = Form.useForm();
  const [expanded, setExpanded] = useState(false);

  // MCUType到芯片ID的映射
  const getChipIdFromMCUType = (mcuType: MCUType): string | null => {
    const mcuLower = mcuType.toLowerCase();
    
    const boardId = `${mcuLower}-devkitc`;
    const chip = getChip(boardId);
    if (chip) return boardId;
    
    const chipId = `${mcuLower}-chip`;
    const chip2 = getChip(chipId);
    if (chip2) return chipId;
    
    const chip3 = getChip(mcuLower);
    if (chip3) return mcuLower;
    
    return null;
  };

  const chipId = getChipIdFromMCUType(selectedMCU);
  const chip: IChip | null = chipId ? getChip(chipId) : null;

  // 转换store类型的PinAllocation到core类型
  const convertToCoreAllocation = (storeAlloc: PinAllocation): CorePinAllocation => {
    return {
      pinId: storeAlloc.pinId,
      functionName: storeAlloc.functionName || storeAlloc.pinFunction || 'gpio',
      customName: storeAlloc.customName,
      gpioMatrixFunction: storeAlloc.gpioMatrixFunction,
      notes: storeAlloc.notes,
    };
  };

  // 处理AI规划
  const handlePlan = async (values: { requirements: string; constraints?: string }) => {
    if (!chip) {
      message.error('未找到芯片，请先选择芯片');
      return;
    }

    console.log('[AIPlanningPanel] ========== 用户触发AI规划 ==========');
    setLoading(true);
    setPlanningResult(null);

    try {
      // 转换store类型的allocations到core类型
      const coreAllocations: CorePinAllocation[] = currentAllocations.map(convertToCoreAllocation);

      const request: PinPlanningRequest = {
        chip,
        currentAllocations: coreAllocations,
        requirements: values.requirements,
        constraints: values.constraints
          ? JSON.parse(values.constraints)
          : undefined,
      };

      // 使用指定的LLM提供商
      const llmService = LLMFactory.create(llmProvider);
      const AIPinPlanner = (await import('@/services/ai-pin-planner')).AIPinPlanner;
      const planner = new AIPinPlanner(llmService);
      
      const result = await planner.planPins(request);
      setPlanningResult(result);

      message.success('AI引脚规划完成！');
    } catch (error) {
      console.error('[AIPlanningPanel] AI规划失败:', error);
      message.error(
        `AI规划失败: ${error instanceof Error ? error.message : '未知错误'}`
      );
    } finally {
      setLoading(false);
    }
  };

  // 应用AI建议的分配
  const handleApplyAllocations = () => {
    if (!planningResult) return;

    onApplyAllocations(planningResult.suggestedAllocations);
    message.success(`已应用 ${planningResult.suggestedAllocations.length} 个引脚分配`);
    setPlanningResult(null);
    setExpanded(false);
  };

  if (!chip) {
    return (
      <Alert
        message="未找到芯片"
        description="请先选择芯片"
        type="warning"
        showIcon
      />
    );
  }

  return (
    <Card
      title={
        <Space>
          <RobotOutlined />
          <span>AI 引脚规划助手</span>
        </Space>
      }
      size="small"
    >
      <Collapse
        activeKey={expanded ? '1' : undefined}
        onChange={(keys) => setExpanded(keys.includes('1'))}
      >
        <Panel
          key="1"
          header={
            <Space>
              <Text strong>使用 AI 智能规划引脚分配</Text>
              {planningResult && (
                <Tag color="green">
                  {planningResult.suggestedAllocations.length} 个建议
                </Tag>
              )}
            </Space>
          }
        >
          <div className="space-y-4">
            {/* LLM提供商选择 */}
            <div>
              <Text strong>LLM提供商:</Text>
              <Select
                value={llmProvider}
                onChange={setLlmProvider}
                style={{ width: 200, marginLeft: 8 }}
                size="small"
              >
                <Option value="deepseek">DeepSeek (推荐)</Option>
                <Option value="groq">Groq (免费快速)</Option>
                <Option value="ollama">Ollama (本地)</Option>
              </Select>
            </div>

            {/* 规划表单 */}
            <Form
              form={form}
              layout="vertical"
              onFinish={handlePlan}
              size="small"
            >
              <Form.Item
                label="功能需求描述"
                name="requirements"
                rules={[{ required: true, message: '请输入功能需求' }]}
                tooltip="描述你的项目需求，例如：需要I2C传感器、SPI显示屏、PWM控制LED等"
              >
                <TextArea
                  rows={4}
                  placeholder="例如：我需要连接一个I2C温度传感器（BMP280），一个SPI显示屏（ST7789），两个PWM控制的LED，以及一个UART调试接口..."
                />
              </Form.Item>

              <Form.Item
                label="约束条件（可选，JSON格式）"
                name="constraints"
                tooltip="可选的约束条件，例如：必须使用某些引脚、禁止使用某些引脚等"
              >
                <TextArea
                  rows={2}
                  placeholder='例如：{"requiredPins": ["gpio21", "gpio22"], "forbiddenPins": ["gpio0"]}'
                />
              </Form.Item>

              <Form.Item>
                <Space>
                  <Button
                    type="primary"
                    icon={<ThunderboltOutlined />}
                    htmlType="submit"
                    loading={loading}
                    size="small"
                  >
                    开始AI规划
                  </Button>
                  <Button
                    icon={<ReloadOutlined />}
                    onClick={() => {
                      form.resetFields();
                      setPlanningResult(null);
                    }}
                    size="small"
                  >
                    重置
                  </Button>
                </Space>
              </Form.Item>
            </Form>

            {/* 规划结果 */}
            {loading && (
              <div className="text-center py-4">
                <Spin size="small" />
                <div className="mt-2">
                  <Text type="secondary">AI正在分析引脚分配方案...</Text>
                </div>
              </div>
            )}

            {planningResult && !loading && (
              <div className="space-y-3">
                <Divider style={{ margin: '12px 0' }} />

                {/* 规划说明 */}
                <div>
                  <Text strong>规划说明：</Text>
                  <Paragraph style={{ marginTop: 8, marginBottom: 0 }}>
                    {planningResult.explanation}
                  </Paragraph>
                </div>

                {/* 建议的分配 */}
                <div>
                  <Space style={{ marginBottom: 8 }}>
                    <Text strong>建议的引脚分配：</Text>
                    <Tag color="blue">
                      {planningResult.suggestedAllocations.length} 个引脚
                    </Tag>
                    {planningResult.conflicts.conflicts.length > 0 && (
                      <Tag color="orange">
                        {planningResult.conflicts.stats.total} 个冲突
                      </Tag>
                    )}
                  </Space>
                  
                  <div className="bg-gray-50 p-3 rounded text-sm max-h-40 overflow-y-auto">
                    {planningResult.suggestedAllocations.map((allocation, idx) => {
                      const pin = chip.getPinById(allocation.pinId);
                      const hasConflict = planningResult.conflicts.conflicts.some(
                        c => c.pinIds.includes(allocation.pinId)
                      );
                      
                      return (
                        <div key={idx} className="mb-2">
                          <Space>
                            {hasConflict ? (
                              <WarningOutlined className="text-orange-500" />
                            ) : (
                              <CheckCircleOutlined className="text-green-500" />
                            )}
                            <Text code>{allocation.pinId}</Text>
                            <Text>({pin?.name || '未知'})</Text>
                            <Tag color="blue" size="small">{allocation.functionName}</Tag>
                            {allocation.customName && (
                              <Tag size="small">{allocation.customName}</Tag>
                            )}
                          </Space>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 操作按钮 */}
                <div>
                  <Button
                    type="primary"
                    icon={<CheckCircleOutlined />}
                    onClick={handleApplyAllocations}
                    block
                    size="small"
                  >
                    应用所有建议到引脚分配表
                  </Button>
                </div>

                {/* 冲突提示 */}
                {planningResult.conflicts.conflicts.length > 0 && (
                  <Alert
                    message={`检测到 ${planningResult.conflicts.stats.total} 个冲突`}
                    description={
                      <div>
                        {planningResult.conflicts.conflicts.slice(0, 3).map((c, idx) => (
                          <div key={idx} className="text-xs mt-1">
                            • {c.message}
                          </div>
                        ))}
                        {planningResult.conflicts.conflicts.length > 3 && (
                          <div className="text-xs mt-1">
                            还有 {planningResult.conflicts.conflicts.length - 3} 个冲突...
                          </div>
                        )}
                      </div>
                    }
                    type="warning"
                    showIcon
                    size="small"
                  />
                )}
              </div>
            )}
          </div>
        </Panel>
      </Collapse>
    </Card>
  );
};

export default AIPlanningPanel;

