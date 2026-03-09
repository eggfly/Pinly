/**
 * AI引脚规划器组件
 * 提供AI辅助的引脚规划和冲突检测功能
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
  List,
  Tag,
  Modal,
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
import { usePinStore } from '@/stores/usePinStore';
import { getChip, getAllChipMetadata } from '@/core/registry';
import { PinPlanningRequest, PinPlanningResult } from '@/services/ai-pin-planner';
import { LLMProvider } from '@/services/llm/types';
import { LLMFactory } from '@/services/llm/llm-factory';
import { PinAllocation as CorePinAllocation } from '@/core/types';
import { PinAllocation, MCUType } from '@/types';

const { TextArea } = Input;
const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

const AIPinPlanner: React.FC = () => {
  const { allocations, addAllocation, selectedMCU, setConflicts } = usePinStore();
  
  // 转换core类型的PinAllocation到store类型
  const convertToStoreAllocation = (coreAlloc: CorePinAllocation): PinAllocation => {
    return {
      pinId: coreAlloc.pinId,
      pinFunction: coreAlloc.functionName as any, // 兼容旧类型
      functionName: coreAlloc.functionName,
      customName: coreAlloc.customName,
      gpioMatrixFunction: coreAlloc.gpioMatrixFunction as any,
      notes: coreAlloc.notes,
    };
  };
  const [loading, setLoading] = useState(false);
  const [planningResult, setPlanningResult] = useState<PinPlanningResult | null>(null);
  const [llmProvider, setLlmProvider] = useState<LLMProvider>(LLMFactory.getDefaultProvider());
  const [form] = Form.useForm();

  // MCUType到芯片ID的映射（优先使用开发板，如果没有则使用芯片）
  const getChipIdFromMCUType = (mcuType: MCUType): string | null => {
    const mcuLower = mcuType.toLowerCase();
    
    // 先尝试查找开发板（board）
    const boardId = `${mcuLower}-devkitc`;
    if (getChip(boardId)) {
      console.log('[AIPinPlanner] 找到开发板:', boardId);
      return boardId;
    }
    
    // 再尝试查找芯片（chip）
    const chipId = `${mcuLower}-chip`;
    if (getChip(chipId)) {
      console.log('[AIPinPlanner] 找到芯片:', chipId);
      return chipId;
    }
    
    // 最后尝试直接使用MCU类型作为ID
    if (getChip(mcuLower)) {
      console.log('[AIPinPlanner] 找到芯片（直接ID）:', mcuLower);
      return mcuLower;
    }
    
    console.warn('[AIPinPlanner] 无法找到芯片，MCU类型:', mcuType);
    console.warn('[AIPinPlanner] 已注册的芯片ID:', getAllChipMetadata().map(m => m.id));
    return null;
  };

  // 获取当前芯片
  const chipId = getChipIdFromMCUType(selectedMCU);
  const chip = chipId ? getChip(chipId) : null;
  
  if (!chip) {
    const allChips = getAllChipMetadata();
    return (
      <Alert
        message="未找到芯片"
        description={
          <div>
            <p>无法找到芯片: {selectedMCU}</p>
            <p>已注册的芯片ID:</p>
            <ul>
              {allChips.map(c => (
                <li key={c.id}>{c.id} - {c.name}</li>
              ))}
            </ul>
            <p>请检查芯片是否正确注册，或尝试使用其他MCU类型。</p>
          </div>
        }
        type="error"
        showIcon
      />
    );
  }
  
  console.log('[AIPinPlanner] 成功获取芯片:', {
    chipId,
    chipName: chip.getMetadata().name,
    mcuType: selectedMCU,
  });

  // 处理AI规划
  const handlePlan = async (values: { requirements: string; constraints?: string }) => {
    console.log('[UI] ========== 用户触发AI规划 ==========');
    console.log('[UI] 时间:', new Date().toISOString());
    console.log('[UI] 选择的LLM提供商:', llmProvider);
    console.log('[UI] 用户需求:', values.requirements);
    console.log('[UI] 约束条件:', values.constraints || '无');
    console.log('[UI] 当前芯片:', selectedMCU);
    console.log('[UI] 当前已有分配数:', allocations.length);

    setLoading(true);
    setPlanningResult(null);

    try {
      // 转换store类型的allocations到core类型
      const coreAllocations: CorePinAllocation[] = allocations.map(a => ({
        pinId: a.pinId,
        functionName: a.functionName || a.pinFunction || 'gpio',
        customName: a.customName,
        gpioMatrixFunction: a.gpioMatrixFunction,
        notes: a.notes,
      }));

      console.log('[UI] 转换后的分配:', coreAllocations);

      const request: PinPlanningRequest = {
        chip,
        currentAllocations: coreAllocations,
        requirements: values.requirements,
        constraints: values.constraints
          ? JSON.parse(values.constraints)
          : undefined,
      };

      console.log('[UI] 创建LLM服务，提供商:', llmProvider);
      // 使用指定的LLM提供商
      const llmService = LLMFactory.create(llmProvider);
      console.log('[UI] LLM服务创建成功');
      
      console.log('[UI] 创建AI规划器...');
      const planner = new (await import('@/services/ai-pin-planner')).AIPinPlanner(llmService);
      console.log('[UI] AI规划器创建成功');
      
      console.log('[UI] 开始调用planPins...');
      const startTime = Date.now();
      const result = await planner.planPins(request);
      const totalDuration = Date.now() - startTime;
      console.log('[UI] ✅ 规划完成，总耗时:', `${totalDuration}ms`);
      
      console.log('[UI] 规划结果:', {
        allocationsCount: result.suggestedAllocations.length,
        conflictsCount: result.conflicts.stats.total,
        hasExplanation: !!result.explanation,
      });

      setPlanningResult(result);

      // 更新冲突检测结果
      if (result.conflicts.conflicts.length > 0) {
        console.log('[UI] 更新冲突检测结果，冲突数:', result.conflicts.conflicts.length);
        // 转换为store中的冲突格式
        const conflicts = result.conflicts.conflicts.map(c => ({
          type: c.type as any,
          severity: c.severity,
          message: c.message,
          pins: c.pinIds,
          suggestion: c.suggestion,
        }));
        setConflicts(conflicts);
      }

      console.log('[UI] ========== AI规划流程完成 ==========');
      message.success('AI引脚规划完成！');
    } catch (error) {
      console.error('[UI] ❌ AI规划失败');
      console.error('[UI] 错误类型:', error instanceof Error ? error.constructor.name : typeof error);
      console.error('[UI] 错误消息:', error instanceof Error ? error.message : String(error));
      console.error('[UI] 错误堆栈:', error instanceof Error ? error.stack : '无堆栈信息');
      console.log('[UI] ========== AI规划流程失败 ==========');
      
      // 提供更友好的错误提示
      let errorMessage = error instanceof Error ? error.message : '未知错误';
      
      // 检查是否是网络错误
      if (errorMessage.includes('Failed to fetch') || errorMessage.includes('网络请求失败')) {
        errorMessage = '网络连接失败。请检查：\n' +
          '1. 网络连接是否正常\n' +
          '2. API Key 是否正确配置（.env 文件中的 VITE_DEEPSEEK_API_KEY）\n' +
          '3. 是否已重启开发服务器（修改 .env 后需要重启）\n' +
          '4. 浏览器控制台是否有 CORS 错误';
      }
      
      // 显示详细的错误信息
      Modal.error({
        title: 'AI规划失败',
        width: 600,
        content: (
          <div>
            <p>{errorMessage}</p>
            <Divider />
            <div>
              <Text strong>调试建议：</Text>
              <ol style={{ marginTop: 8, paddingLeft: 20 }}>
                <li>打开浏览器开发者工具（F12）查看 Console 标签的详细日志</li>
                <li>检查 Network 标签查看 HTTP 请求是否成功</li>
                <li>确认 .env 文件中的 API Key 配置正确</li>
                <li>尝试切换到其他 LLM 提供商（如 Groq 或 Ollama）</li>
              </ol>
            </div>
          </div>
        ),
      });
      
      message.error('AI规划失败，请查看弹窗了解详情');
    } finally {
      setLoading(false);
    }
  };

  // 应用AI建议的分配
  const handleApplyAllocations = () => {
    if (!planningResult) return;

    planningResult.suggestedAllocations.forEach(allocation => {
      addAllocation(convertToStoreAllocation(allocation));
    });

    message.success(`已应用 ${planningResult.suggestedAllocations.length} 个引脚分配`);
    setPlanningResult(null);
  };

  // 应用单个分配
  const handleApplySingle = (allocation: CorePinAllocation) => {
    addAllocation(convertToStoreAllocation(allocation));
    message.success(`已应用引脚 ${allocation.pinId} 的分配`);
  };

  // 分析冲突
  const handleAnalyzeConflicts = async () => {
    if (!planningResult || planningResult.conflicts.conflicts.length === 0) {
      message.warning('没有冲突需要分析');
      return;
    }

    setLoading(true);
    try {
      const llmService = LLMFactory.create(llmProvider);
      const planner = new (await import('@/services/ai-pin-planner')).AIPinPlanner(llmService);
      
      const analysis = await planner.analyzeConflicts(
        chip,
        planningResult.suggestedAllocations,
        planningResult.conflicts
      );

      Modal.info({
        title: 'AI冲突分析',
        width: 800,
        content: (
          <div className="space-y-4">
            <div>
              <Title level={5}>分析结果</Title>
              <Paragraph>{analysis.analysis}</Paragraph>
            </div>
            <Divider />
            <div>
              <Title level={5}>解决建议</Title>
              <List
                dataSource={analysis.suggestions}
                renderItem={(item, index) => (
                  <List.Item>
                    <Text>{index + 1}. {item}</Text>
                  </List.Item>
                )}
              />
            </div>
          </div>
        ),
      });
    } catch (error) {
      message.error(`冲突分析失败: ${error instanceof Error ? error.message : '未知错误'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 头部 */}
      <Card>
        <div className="flex items-center justify-between">
          <div>
            <Title level={2} className="!mb-2">
              <RobotOutlined className="mr-2" />
              AI引脚规划助手
            </Title>
            <Text type="secondary">
              使用AI大模型智能规划引脚分配，自动检测冲突并提供优化建议
            </Text>
          </div>
        </div>
      </Card>

      {/* LLM提供商选择 */}
      <Card title="LLM配置">
        <Space>
          <Text>选择LLM提供商:</Text>
          <Select
            value={llmProvider}
            onChange={setLlmProvider}
            style={{ width: 200 }}
          >
            <Option value="deepseek">
              DeepSeek (推荐 - 中文支持好)
            </Option>
            <Option value="groq">
              Groq (免费且快速)
            </Option>
            <Option value="ollama">
              Ollama (本地运行 - 完全免费)
            </Option>
          </Select>
          {llmProvider === 'deepseek' && (
            <Alert
              message="需要配置DeepSeek API Key"
              description="请在环境变量中设置 VITE_DEEPSEEK_API_KEY，或访问 https://platform.deepseek.com/ 获取API Key"
              type="info"
              showIcon
              style={{ flex: 1 }}
            />
          )}
          {llmProvider === 'groq' && (
            <Alert
              message="需要配置Groq API Key"
              description="请在环境变量中设置 VITE_GROQ_API_KEY，或访问 https://console.groq.com/ 获取免费API Key"
              type="info"
              showIcon
              style={{ flex: 1 }}
            />
          )}
          {llmProvider === 'ollama' && (
            <Alert
              message="需要安装Ollama"
              description="请访问 https://ollama.ai/ 安装Ollama，并确保运行在 http://localhost:11434"
              type="info"
              showIcon
              style={{ flex: 1 }}
            />
          )}
        </Space>
      </Card>

      {/* 规划表单 */}
      <Card title="引脚规划请求">
        <Form
          form={form}
          layout="vertical"
          onFinish={handlePlan}
        >
          <Form.Item
            label="功能需求描述"
            name="requirements"
            rules={[{ required: true, message: '请输入功能需求' }]}
            tooltip="用自然语言描述你的项目需求，例如：需要2个I2C设备、1个SPI显示屏、3个PWM输出等"
          >
            <TextArea
              rows={6}
              placeholder="例如：我需要连接一个I2C传感器（BMP280），一个SPI显示屏（ST7789），两个PWM控制的LED，以及一个UART调试接口..."
            />
          </Form.Item>

          <Form.Item
            label="约束条件（可选，JSON格式）"
            name="constraints"
            tooltip="可选的约束条件，例如：必须使用某些引脚、禁止使用某些引脚等"
          >
            <TextArea
              rows={3}
              placeholder='例如：{"requiredPins": ["gpio21", "gpio22"], "forbiddenPins": ["gpio0"], "preferredFunctions": ["i2c", "spi"]}'
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button
                type="primary"
                icon={<ThunderboltOutlined />}
                htmlType="submit"
                loading={loading}
                size="large"
              >
                开始AI规划
              </Button>
              <Button
                icon={<ReloadOutlined />}
                onClick={() => {
                  form.resetFields();
                  setPlanningResult(null);
                }}
              >
                重置
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      {/* 规划结果 */}
      {loading && (
        <Card>
          <div className="text-center py-8">
            <Spin size="large" />
            <div className="mt-4">
              <Text>AI正在分析引脚分配方案...</Text>
            </div>
          </div>
        </Card>
      )}

      {planningResult && !loading && (
        <>
          {/* 规划说明 */}
          <Card
            title={
              <Space>
                <CheckCircleOutlined className="text-green-500" />
                <span>规划结果</span>
              </Space>
            }
            extra={
              <Space>
                <Button
                  type="primary"
                  onClick={handleApplyAllocations}
                >
                  应用所有建议
                </Button>
                {planningResult.conflicts.conflicts.length > 0 && (
                  <Button
                    icon={<WarningOutlined />}
                    onClick={handleAnalyzeConflicts}
                  >
                    AI分析冲突
                  </Button>
                )}
              </Space>
            }
          >
            <div className="space-y-4">
              <div>
                <Title level={5}>规划说明</Title>
                <Paragraph>{planningResult.explanation}</Paragraph>
              </div>

              {planningResult.recommendations && planningResult.recommendations.length > 0 && (
                <div>
                  <Title level={5}>优化建议</Title>
                  <List
                    dataSource={planningResult.recommendations}
                    renderItem={(item, index) => (
                      <List.Item>
                        <Text>{index + 1}. {item}</Text>
                      </List.Item>
                    )}
                  />
                </div>
              )}
            </div>
          </Card>

          {/* 建议的分配 */}
          <Card title="建议的引脚分配">
            <List
              dataSource={planningResult.suggestedAllocations}
              renderItem={(allocation) => {
                const pin = chip.getPinById(allocation.pinId);
                const hasConflict = planningResult.conflicts.conflicts.some(
                  c => c.pinIds.includes(allocation.pinId)
                );

                return (
                  <List.Item
                    actions={[
                      <Button
                        key="apply"
                        type="link"
                        onClick={() => handleApplySingle(allocation)}
                      >
                        应用
                      </Button>,
                    ]}
                  >
                    <List.Item.Meta
                      avatar={
                        hasConflict ? (
                          <WarningOutlined className="text-orange-500 text-xl" />
                        ) : (
                          <CheckCircleOutlined className="text-green-500 text-xl" />
                        )
                      }
                      title={
                        <Space>
                          <Text strong>
                            {allocation.pinId} ({pin?.name || '未知'})
                          </Text>
                          <Tag color="blue">{allocation.functionName}</Tag>
                          {allocation.customName && (
                            <Tag>{allocation.customName}</Tag>
                          )}
                          {hasConflict && (
                            <Tag color="orange">有冲突</Tag>
                          )}
                        </Space>
                      }
                      description={
                        <div>
                          {allocation.notes && (
                            <Text type="secondary">{allocation.notes}</Text>
                          )}
                          {hasConflict && (
                            <div className="mt-2">
                              {planningResult.conflicts.conflicts
                                .filter(c => c.pinIds.includes(allocation.pinId))
                                .map((c, idx) => (
                                  <Alert
                                    key={idx}
                                    message={c.message}
                                    type="warning"
                                    showIcon
                                    style={{ marginTop: 8 }}
                                  />
                                ))}
                            </div>
                          )}
                        </div>
                      }
                    />
                  </List.Item>
                );
              }}
            />
          </Card>

          {/* 冲突统计 */}
          {planningResult.conflicts.conflicts.length > 0 && (
            <Card
              title={
                <Space>
                  <WarningOutlined className="text-orange-500" />
                  <span>冲突检测结果</span>
                </Space>
              }
            >
              <div className="grid grid-cols-4 gap-4 mb-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {planningResult.conflicts.stats.total}
                  </div>
                  <div className="text-sm text-gray-500">总冲突数</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {planningResult.conflicts.stats.critical}
                  </div>
                  <div className="text-sm text-gray-500">严重</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {planningResult.conflicts.stats.high}
                  </div>
                  <div className="text-sm text-gray-500">高</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {planningResult.conflicts.stats.medium + planningResult.conflicts.stats.low}
                  </div>
                  <div className="text-sm text-gray-500">中低</div>
                </div>
              </div>

              <List
                dataSource={planningResult.conflicts.conflicts.slice(0, 5)}
                renderItem={(conflict) => (
                  <List.Item>
                    <Alert
                      message={conflict.message}
                      description={conflict.suggestion}
                      type={
                        conflict.severity === 'critical' || conflict.severity === 'high'
                          ? 'error'
                          : 'warning'
                      }
                      showIcon
                      style={{ width: '100%' }}
                    />
                  </List.Item>
                )}
              />
            </Card>
          )}
        </>
      )}
    </div>
  );
};

export default AIPinPlanner;

