export default {
  // 应用名称
  app: {
    name: 'Pinly',
    description: '可爱的引脚分配工具',
    tagline: '通用引脚分配工具',
  },

  // 导航菜单
  nav: {
    esp32DevKit: 'ESP32 DevKit',
    esp32S3QFN: 'ESP32-S3 QFN',
    classic: '传统分配',
    viewer: '引脚查看',
    conflict: '冲突检查',
  },

  // 通用按钮和操作
  common: {
    select: '选择',
    save: '保存',
    export: '导出',
    clear: '清空',
    clearAll: '清空所有',
    cancel: '取消',
    confirm: '确认',
    delete: '删除',
    edit: '编辑',
    close: '关闭',
    search: '搜索',
    filter: '过滤',
    reset: '重置',
    submit: '提交',
    loading: '加载中...',
    noData: '暂无数据',
    success: '成功',
    error: '错误',
    warning: '警告',
    info: '信息',
    other: '其他',
  },

  // 引脚分配器
  allocator: {
    title: '交互式引脚分配器',
    subtitle: '可视化芯片布局和引脚分配',
    esp32S3Title: 'ESP32-S3 QFN 引脚分配器',
    esp32S3Subtitle: 'ESP32-S3 QFN-56 封装芯片引脚可视化分配工具',
    classicTitle: '引脚分配器',
    classicSubtitle: '选择微控制器类型，然后为引脚分配功能',
    selectMCU: '选择微控制器',
    saveProject: '保存项目',
    exportProject: '导出项目',
    allocatedPins: '已分配引脚',
    availablePins: '可用引脚',
    conflictPins: '冲突引脚',
    criticalConflicts: '严重冲突',
    mediumConflicts: '中等冲突',
    chipLayout: '芯片布局',
    pinList: '引脚列表',
  },

  // 设备类型
  deviceType: {
    chip: '芯片',
    board: '开发板',
  },

  // 微控制器类型
  mcu: {
    esp32: 'ESP32',
    esp32chip: 'ESP32',
    esp32devkitc: 'ESP32-DevKitC',
    esp32s3: 'ESP32-S3',
    esp32s3chip: 'ESP32-S3',
    esp32s3devkitc: 'ESP32-S3 DevKitC',
    rp2040: 'RP2040',
    rp2040chip: 'RP2040',
    rp2040pico: 'Raspberry Pi Pico',
    pico2040: 'Pico 2040',
    stm32: 'STM32',
  },

  // 引脚类型
  pinType: {
    digital: '数字引脚',
    analog: '模拟引脚',
    power: '电源引脚',
    ground: '地线引脚',
    communication: '通信引脚',
    reserved: '保留引脚',
  },

  // 引脚功能
  pinFunction: {
    gpio: 'GPIO',
    adc: 'ADC',
    dac: 'DAC',
    pwm: 'PWM',
    uart: 'UART',
    spi: 'SPI',
    i2c: 'I2C',
    can: 'CAN',
    usb: 'USB',
    clock: '时钟',
    reset: '复位',
    boot: '启动',
    vcc: '电源',
    gnd: '地线',
    touch: '触摸',
  },

  // 引脚表格
  pinTable: {
    pin: '引脚',
    allocation: '分配用途',
    ioType: 'IO 类型',
    notes: '备注',
    conflicts: '冲突',
    strappingPin: 'Strapping Pin',
    pullType: '上拉/下拉',
    driveType: '驱动类型',
    yes: '是',
    no: '否',
    allocated: '已分配',
    unallocated: '未分配',
    none: '无',
    internalPullup: '内部上拉',
    internalPulldown: '内部下拉',
    externalPullup: '外部上拉',
    externalPulldown: '外部下拉',
    pushPull: 'Push-Pull',
    openDrain: 'Open-Drain',
    other: '其他',
  },

  // 冲突信息
  conflict: {
    title: '冲突检查',
    noConflicts: '没有发现冲突',
    pinConflict: '引脚冲突',
    functionConflict: '功能冲突',
    voltageConflict: '电压冲突',
    currentConflict: '电流冲突',
    electricalConflict: '电气冲突',
    severity: {
      low: '低',
      medium: '中等',
      high: '高',
      critical: '严重',
    },
  },

  // 设计规则
  rules: {
    strappingPinWarning: '⚠️ 警告：{{pin}} 是 Strapping Pin ({{function}})，请确保正确配置上拉/下拉电阻',
    strappingPinCritical: '⚠️ 严重警告：{{pin}} 是 Strapping Pin ({{function}})，{{restriction}}',
    gpio0BootMode: '外部下拉会导致无法进入 BOOT 模式，影响 Flash 烧录！',
    gpio0Suggestion: 'GPIO0 必须使用外部上拉或内部上拉，不能使用外部下拉。如需使用外部下拉，请选择其他 GPIO 引脚。',
    i2cOpenDrain: '⚠️ I2C 引脚 {{pin}} 必须配置为 Open-Drain 模式',
    i2cSuggestion: 'I2C 总线协议要求使用 Open-Drain 模式，请修改引脚配置',
    qspiWarning: '⚠️ 警告：{{pin}} 是 QSPI 引脚，通常用于 Flash/PSRAM，不建议用于其他用途',
    qspiSuggestion: 'QSPI 引脚用于连接外部 Flash 和 PSRAM，除非确定不需要这些功能，否则不建议重新分配',
  },

  // 消息提示
  message: {
    pinAllocated: '已为引脚 {{pin}} 分配 {{function}} 功能',
    pinUpdated: '已更新引脚 {{pin}} 的功能为 {{function}}',
    pinDeallocated: '已取消引脚分配',
    allCleared: '已清空所有引脚分配',
    pinNotSupported: '引脚 {{pin}} 不支持 {{function}} 功能',
    projectSaved: '项目已保存',
    projectExported: '项目已导出',
  },

  // 引脚查看器
  viewer: {
    title: '引脚查看器',
    subtitle: '查看微控制器的引脚定义和功能',
  },

  // 页脚
  footer: {
    copyright: '© 2025 Pinly - 开源通用引脚分配工具',
    supported: '支持 ESP32、ESP32-S3、Pico 2040、RP2040 等微控制器',
  },
}

