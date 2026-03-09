/**
 * 硬件AI架构师组件
 * 提供完整的硬件设计、GPIO规划和KiCad原理图生成功能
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
  Tabs,
  Descriptions,
  Collapse,
  Code,
} from 'antd';
import {
  RobotOutlined,
  ThunderboltOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  DownloadOutlined,
  FileTextOutlined,
  ApiOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { usePinStore } from '@/stores/usePinStore';
import { getChip, getAllChipMetadata } from '@/core/registry';
import { LLMProvider } from '@/services/llm/types';
import { LLMFactory } from '@/services/llm/llm-factory';
import { HardwareArchitect, HardwareDesignRequest, HardwareDesignResult } from '@/services/hardware-architect';
import { KiCadGenerator, KiCadGenerationRequest } from '@/services/kicad-generator';
import { PinAllocation as CorePinAllocation } from '@/core/types';
import { PinAllocation, MCUType } from '@/types';
// Mermaid图表渲染 - 使用CDN或动态导入
const renderMermaidDiagram = (diagram: string, containerId: string) => {
  // 动态加载mermaid
  if (typeof window !== 'undefined') {
    import('https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js').then((mermaid) => {
      mermaid.default.initialize({ startOnLoad: true, theme: 'default' });
      mermaid.default.contentLoaded();
    }).catch(() => {
      console.warn('Mermaid加载失败，将显示原始文本');
    });
  }
};

const { TextArea } = Input;
const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { Panel } = Collapse;

const HardwareArchitectComponent: React.FC = () => {
  const { allocations, addAllocation, selectedMCU, setConflicts } = usePinStore();
  
  const [loading, setLoading] = useState(false);
  const [designResult, setDesignResult] = useState<HardwareDesignResult | null>(null);
  const [kicadResult, setKicadResult] = useState<string | null>(null);
  const [llmProvider, setLlmProvider] = useState<LLMProvider>('gemini');
  const [form] = Form.useForm();
  const [activeTab, setActiveTab] = useState('design');

  // MCUType到芯片ID的映射
  const getChipIdFromMCUType = (mcuType: MCUType): string | null => {
    const mcuLower = mcuType.toLowerCase();
    const boardId = `${mcuLower}-devkitc`;
    if (getChip(boardId)) {
      return boardId;
    }
    const chipId = `${mcuLower}-chip`;
    if (getChip(chipId)) {
      return chipId;
    }
    if (getChip(mcuLower)) {
      return mcuLower;
    }
    return null;
  };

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
          </div>
        }
        type="error"
        showIcon
      />
    );
  }

  // 处理硬件设计
  const handleDesign = async (values: { requirements: string; constraints?: string }) => {
    console.log('[HardwareArchitect] 开始硬件设计...');
    setLoading(true);
    setDesignResult(null);
    setKicadResult(null);

    try {
      const llmService = LLMFactory.create(llmProvider);
      const architect = new HardwareArchitect(llmService);

      const request: HardwareDesignRequest = {
        chip,
        requirements: values.requirements,
        constraints: values.constraints
          ? JSON.parse(values.constraints)
          : undefined,
      };

      const result = await architect.designHardware(request);
      setDesignResult(result);
      setActiveTab('design');
      message.success('硬件架构设计完成！');
    } catch (error) {
      console.error('[HardwareArchitect] 设计失败:', error);
      Modal.error({
        title: '硬件设计失败',
        content: error instanceof Error ? error.message : '未知错误',
      });
      message.error('硬件设计失败');
    } finally {
      setLoading(false);
    }
  };

  // 生成KiCad原理图
  const handleGenerateKiCad = async () => {
    if (!designResult) {
      message.warning('请先完成硬件设计');
      return;
    }

    setLoading(true);
    try {
      const llmService = LLMFactory.create(llmProvider);
      const generator = new KiCadGenerator(llmService);

      // 读取参考原理图
      let referenceSchematic: string | undefined;
      try {
        // 尝试从public目录加载
        const response = await fetch('/CM5IO.kicad_sch');
        if (response.ok) {
          referenceSchematic = await response.text();
        } else {
          // 如果public目录没有，尝试从项目根目录加载（开发环境）
          const devResponse = await fetch('/CM5IO.kicad_sch');
          if (devResponse.ok) {
            referenceSchematic = await devResponse.text();
          }
        }
      } catch (e) {
        console.warn('无法加载参考原理图:', e);
        // 如果无法加载，使用一个简化的示例
        referenceSchematic = `(kicad_sch
  (version 20250114)
  (generator "eeschema")
  (generator_version "9.0")
  (paper "A4")
  (title_block
    (title "Example Schematic")
  )
)`;
      }

      const request: KiCadGenerationRequest = {
        hardwareDesign: designResult,
        chipModel: chip.getMetadata().model,
        referenceSchematic,
      };

      const result = await generator.generateSchematic(request);
      setKicadResult(result.schematicContent);
      setActiveTab('kicad');
      message.success('KiCad原理图生成完成！');
      
      if (result.warnings && result.warnings.length > 0) {
        Modal.warning({
          title: '生成警告',
          content: (
            <div>
              {result.warnings.map((w, i) => (
                <p key={i}>{w}</p>
              ))}
            </div>
          ),
        });
      }
    } catch (error) {
      console.error('[HardwareArchitect] KiCad生成失败:', error);
      Modal.error({
        title: 'KiCad原理图生成失败',
        content: error instanceof Error ? error.message : '未知错误',
      });
      message.error('KiCad原理图生成失败');
    } finally {
      setLoading(false);
    }
  };

  // 下载KiCad文件
  const handleDownloadKiCad = () => {
    if (!kicadResult) {
      message.warning('没有可下载的原理图');
      return;
    }

    const blob = new Blob([kicadResult], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${designResult?.projectName || 'schematic'}.kicad_sch`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    message.success('原理图文件已下载');
  };

  // 应用引脚分配
  const handleApplyAllocations = () => {
    if (!designResult) return;

    designResult.pinAllocations.forEach(allocation => {
      const storeAllocation: PinAllocation = {
        pinId: allocation.pinId,
        pinFunction: allocation.functionName as any,
        functionName: allocation.functionName,
        customName: allocation.customName,
        notes: allocation.notes,
      };
      addAllocation(storeAllocation);
    });

    message.success(`已应用 ${designResult.pinAllocations.length} 个引脚分配`);
  };

  // 渲染架构图
  const renderArchitectureDiagram = () => {
    if (!designResult?.architectureDiagram) {
      return <Text type="secondary">暂无架构图</Text>;
    }

    const diagramId = `mermaid-diagram-${Date.now()}`;
    
    React.useEffect(() => {
      // 动态加载并渲染Mermaid
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js';
      script.onload = () => {
        if ((window as any).mermaid) {
          (window as any).mermaid.initialize({ startOnLoad: true, theme: 'default' });
          (window as any).mermaid.contentLoaded();
        }
      };
      document.head.appendChild(script);
      
      return () => {
        // 清理
        const existingScript = document.querySelector(`script[src="${script.src}"]`);
        if (existingScript) {
          document.head.removeChild(existingScript);
        }
      };
    }, []);

    return (
      <div>
        <div className="mermaid" id={diagramId}>
          {designResult.architectureDiagram}
        </div>
        <Alert
          message="架构图说明"
          description="如果架构图未正确显示，请检查Mermaid语法是否正确，或查看原始代码"
          type="info"
          style={{ marginTop: 16 }}
        />
        <Code block style={{ marginTop: 16 }}>
          {designResult.architectureDiagram}
        </Code>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* 头部 */}
      <Card>
        <div className="flex items-center justify-between">
          <div>
            <Title level={2} className="!mb-2">
              <RobotOutlined className="mr-2" />
              硬件AI架构师
            </Title>
            <Text type="secondary">
              使用AI设计完整的硬件电路架构、GPIO引脚规划和KiCad原理图
            </Text>
          </div>
        </div>
      </Card>

      {/* LLM配置 */}
      <Card title={<><SettingOutlined className="mr-2" />LLM配置</>}>
        <Space>
          <Text>选择LLM提供商:</Text>
          <Select
            value={llmProvider}
            onChange={setLlmProvider}
            style={{ width: 200 }}
          >
            <Option value="gemini">
              Gemini 3 Pro (推荐 - 原理图生成)
            </Option>
            <Option value="deepseek">
              DeepSeek (中文支持好)
            </Option>
            <Option value="groq">
              Groq (免费且快速)
            </Option>
            <Option value="ollama">
              Ollama (本地运行)
            </Option>
          </Select>
          {llmProvider === 'gemini' && (
            <Alert
              message="需要配置Gemini API Key"
              description="请在环境变量中设置 VITE_GEMINI_API_KEY，或访问 https://makersuite.google.com/app/apikey 获取API Key"
              type="info"
              showIcon
              style={{ flex: 1 }}
            />
          )}
        </Space>
      </Card>

      {/* 设计表单 */}
      <Card title={<><FileTextOutlined className="mr-2" />硬件设计需求</>}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleDesign}
        >
          <Form.Item
            label="项目需求描述"
            name="requirements"
            rules={[{ required: true, message: '请输入项目需求' }]}
            tooltip="用自然语言描述你的硬件项目需求，例如：基于ESP32-S3的可编程手表，搭载灰度半反射夏普显示屏（SPI接口），有充放电电路和USB刷机接口，有温度补偿的RTC独立芯片"
          >
            <TextArea
              rows={8}
              placeholder="例如：我要做一个基于ESP32-S3的可编程手表，需要：
- 灰度半反射夏普显示屏（SPI接口）
- 充放电电路
- USB刷机接口
- 温度补偿的RTC独立芯片
- 电池管理
- 按键输入..."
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
                开始硬件设计
              </Button>
              <Button
                onClick={() => {
                  form.resetFields();
                  setDesignResult(null);
                  setKicadResult(null);
                }}
              >
                重置
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      {/* 加载状态 */}
      {loading && (
        <Card>
          <div className="text-center py-8">
            <Spin size="large" />
            <div className="mt-4">
              <Text>AI正在设计硬件架构...</Text>
            </div>
          </div>
        </Card>
      )}

      {/* 设计结果 */}
      {designResult && !loading && (
        <Card>
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={[
              {
                key: 'design',
                label: '硬件设计',
                children: (
                  <div className="space-y-6">
                    {/* 项目信息 */}
                    <Card title="项目信息" size="small">
                      <Descriptions column={1}>
                        <Descriptions.Item label="项目名称">
                          {designResult.projectName}
                        </Descriptions.Item>
                        <Descriptions.Item label="项目描述">
                          {designResult.projectDescription}
                        </Descriptions.Item>
                      </Descriptions>
                    </Card>

                    {/* 架构说明 */}
                    <Card title="架构说明" size="small">
                      <Paragraph>{designResult.architectureExplanation}</Paragraph>
                    </Card>

                    {/* 电路模块 */}
                    <Card title="电路模块" size="small">
                      <List
                        dataSource={designResult.modules}
                        renderItem={(module) => (
                          <List.Item>
                            <Card
                              title={
                                <Space>
                                  <Tag color={
                                    module.type === 'power' ? 'red' :
                                    module.type === 'communication' ? 'blue' :
                                    module.type === 'sensor' ? 'green' :
                                    module.type === 'display' ? 'purple' :
                                    'default'
                                  }>
                                    {module.type}
                                  </Tag>
                                  {module.name}
                                </Space>
                              }
                              style={{ width: '100%' }}
                              size="small"
                            >
                              <Paragraph>{module.description}</Paragraph>
                              <Divider />
                              <Title level={5}>引脚分配</Title>
                              <List
                                size="small"
                                dataSource={module.pins}
                                renderItem={(pin) => (
                                  <List.Item>
                                    <Text code>{pin.pinId}</Text>
                                    <Text className="ml-2">{pin.function}</Text>
                                    <Text type="secondary" className="ml-2">- {pin.description}</Text>
                                  </List.Item>
                                )}
                              />
                              <Divider />
                              <Title level={5}>电路说明</Title>
                              <Paragraph>{module.circuitDescription}</Paragraph>
                              <Divider />
                              <Title level={5}>关键元件</Title>
                              <List
                                size="small"
                                dataSource={module.components}
                                renderItem={(comp) => (
                                  <List.Item>
                                    <Text strong>{comp.name}</Text>
                                    {comp.value && <Text className="ml-2" code>{comp.value}</Text>}
                                    <Text type="secondary" className="ml-2">- {comp.description}</Text>
                                  </List.Item>
                                )}
                              />
                            </Card>
                          </List.Item>
                        )}
                      />
                    </Card>

                    {/* GPIO引脚分配 */}
                    <Card
                      title="GPIO引脚分配"
                      size="small"
                      extra={
                        <Button
                          type="primary"
                          size="small"
                          onClick={handleApplyAllocations}
                        >
                          应用所有分配
                        </Button>
                      }
                    >
                      <List
                        dataSource={designResult.pinAllocations}
                        renderItem={(allocation) => {
                          const pin = chip.getPinById(allocation.pinId);
                          return (
                            <List.Item>
                              <List.Item.Meta
                                title={
                                  <Space>
                                    <Text strong>{allocation.pinId}</Text>
                                    <Text>({pin?.name || '未知'})</Text>
                                    <Tag color="blue">{allocation.functionName}</Tag>
                                    {allocation.customName && (
                                      <Tag>{allocation.customName}</Tag>
                                    )}
                                  </Space>
                                }
                                description={allocation.notes}
                              />
                            </List.Item>
                          );
                        }}
                      />
                    </Card>

                    {/* 设计建议 */}
                    {designResult.recommendations && designResult.recommendations.length > 0 && (
                      <Card title="设计建议" size="small">
                        <List
                          dataSource={designResult.recommendations}
                          renderItem={(rec, index) => (
                            <List.Item>
                              <Text>{index + 1}. {rec}</Text>
                            </List.Item>
                          )}
                        />
                      </Card>
                    )}

                    {/* 架构图 */}
                    {designResult.architectureDiagram && (
                      <Card title="架构图" size="small">
                        {renderArchitectureDiagram()}
                      </Card>
                    )}

                    {/* 生成KiCad按钮 */}
                    <Card>
                      <Space>
                        <Button
                          type="primary"
                          icon={<ApiOutlined />}
                          onClick={handleGenerateKiCad}
                          loading={loading}
                          size="large"
                        >
                          生成KiCad原理图
                        </Button>
                        <Text type="secondary">
                          使用Gemini 3 Pro生成标准的.kicad_sch文件
                        </Text>
                      </Space>
                    </Card>
                  </div>
                ),
              },
              {
                key: 'kicad',
                label: 'KiCad原理图',
                children: kicadResult ? (
                  <div className="space-y-4">
                    <Card
                      title="生成的KiCad原理图"
                      extra={
                        <Button
                          type="primary"
                          icon={<DownloadOutlined />}
                          onClick={handleDownloadKiCad}
                        >
                          下载文件
                        </Button>
                      }
                    >
                      <Code
                        block
                        style={{
                          maxHeight: '600px',
                          overflow: 'auto',
                          fontSize: '12px',
                        }}
                      >
                        {kicadResult}
                      </Code>
                    </Card>
                  </div>
                ) : (
                  <Alert
                    message="尚未生成原理图"
                    description="请先完成硬件设计，然后点击\"生成KiCad原理图\"按钮"
                    type="info"
                  />
                ),
              },
            ]}
          />
        </Card>
      )}
    </div>
  );
};

export default HardwareArchitectComponent;

