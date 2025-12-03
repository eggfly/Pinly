# uPinly - Universal Pin Allocation Tool

An open-source universal pin GUI allocation tool that supports pin allocation and IO checking for various microcontrollers including ESP32, Pico 2040, STM32, 51 MCU, and more.

## 🚀 Features

- **Interactive Pin Allocation**: Intuitive chip-centered visualization interface with drag-and-drop pin allocation
- **Multi-Platform Support**: Supports mainstream microcontrollers including ESP32, Raspberry Pi Pico 2040, STM32 series, 51 MCU, and more
- **Smart Conflict Detection**: Automatically detects pin conflicts, functional conflicts, and electrical characteristic conflicts
- **Real-time Validation**: Real-time validation of pin allocation rationality and compatibility
- **Visual Export**: Supports export to high-quality images, CSV tables, and PDF documents
- **Pin Mapping**: Multi-directional pin layouts (left, right, top, bottom) with different colors identifying different function types
- **Built-in Data**: Built-in pin definitions and functional characteristics for various microcontroller models
- **Cross-platform**: Based on Web technology, supports deployment on browsers, WeChat Mini Programs, and other platforms
- **Open Source**: MIT license, completely open source

## 🛠 Tech Stack

- **Frontend Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **UI Component Library**: Ant Design
- **State Management**: Zustand
- **Chart Visualization**: D3.js
- **Styling**: Tailwind CSS
- **Development Tools**: ESLint + Prettier

## 📦 Project Structure

```
uPinly/
├── src/
│   ├── components/                    # React components
│   │   ├── InteractivePinAllocator/ # Interactive pin allocator
│   │   │   ├── ChipVisualization.tsx # Chip visualization component
│   │   │   ├── PinMap.tsx           # Pin mapping component
│   │   │   ├── AllocationSummary.tsx # Allocation summary component
│   │   │   └── ExportModal.tsx      # Export modal
│   │   ├── PinAllocator/            # Traditional pin allocator
│   │   ├── PinViewer/               # Pin viewer component
│   │   └── ConflictChecker/         # Conflict checker component
│   ├── data/                        # Microcontroller data
│   │   ├── esp32/                   # ESP32 pin definitions
│   │   ├── pico2040/                # Pico 2040 pin definitions
│   │   ├── stm32/                   # STM32 pin definitions
│   │   └── mcu51/                   # 51 MCU pin definitions
│   ├── hooks/                       # Custom React Hooks
│   ├── stores/                      # State management
│   ├── types/                       # TypeScript type definitions
│   └── utils/                       # Utility functions
├── public/                          # Static resources
├── docs/                            # Project documentation
└── tests/                           # Test files
```

## 🚀 Quick Start

### Requirements

- Node.js >= 16.0.0
- npm >= 8.0.0 or yarn >= 1.22.0

### Install Dependencies

```bash
npm install
# or
yarn install
```

### Local Development

```bash
npm run dev
# or
yarn dev
```

Visit http://localhost:5173 to view the application

### Build for Production

```bash
npm run build
# or
yarn build
```

## 🔧 Development & Debugging

### Debug Mode

```bash
npm run dev:debug
```

### Code Linting

```bash
npm run lint
npm run lint:fix
```

### Type Checking

```bash
npm run type-check
```

## 📱 WeChat Mini Program Support

The project adopts a modular design with core logic separated from UI, making it easy to port to WeChat Mini Programs:

- Core pin allocation logic is in `src/utils/`
- Data layer is in `src/data/`
- UI components can be replaced with Mini Program components

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details

## 🙏 Acknowledgments

- Thanks to all contributors for their support
- Thanks to the open source community for excellent tools and libraries

## 📞 Contact Us

- Project Homepage: https://github.com/eggfly/uPinly
- Issue Tracker: https://github.com/eggfly/uPinly/issues
- Email: [your-email@example.com]

---

⭐ If this project helps you, please give us a star!

---

# uPinly - 通用引脚分配工具

一个开源的通用引脚GUI分配工具，支持ESP32、Pico 2040、STM32、51单片机等多种微控制器的引脚分配和IO检查。

## 🚀 功能特性

- **交互式引脚分配**: 以芯片为中心的直观可视化界面，支持拖拽式引脚分配
- **多平台支持**: 支持ESP32、Raspberry Pi Pico 2040、STM32系列、51单片机等主流微控制器
- **智能冲突检测**: 自动检测引脚冲突、功能冲突和电气特性冲突
- **实时验证**: 实时验证引脚分配的合理性和兼容性
- **可视化导出**: 支持导出为高质量图片、CSV表格和PDF文档
- **引脚映射**: 左右上下多方向引脚布局，不同颜色标识不同功能类型
- **数据内置**: 内置各型号微控制器的引脚定义和功能特性
- **跨平台**: 基于Web技术，支持浏览器、微信小程序等多平台部署
- **开源免费**: MIT许可证，完全开源

## 🛠 技术栈

- **前端框架**: React 18 + TypeScript
- **构建工具**: Vite
- **UI组件库**: Ant Design
- **状态管理**: Zustand
- **图表可视化**: D3.js
- **样式**: Tailwind CSS
- **开发工具**: ESLint + Prettier

## 📦 项目结构

```
uPinly/
├── src/
│   ├── components/                    # React组件
│   │   ├── InteractivePinAllocator/ # 交互式引脚分配器
│   │   │   ├── ChipVisualization.tsx # 芯片可视化组件
│   │   │   ├── PinMap.tsx           # 引脚映射组件
│   │   │   ├── AllocationSummary.tsx # 分配汇总组件
│   │   │   └── ExportModal.tsx      # 导出模态框
│   │   ├── PinAllocator/            # 传统引脚分配器
│   │   ├── PinViewer/               # 引脚查看器组件
│   │   └── ConflictChecker/         # 冲突检查组件
│   ├── data/                        # 微控制器数据
│   │   ├── esp32/                   # ESP32引脚定义
│   │   ├── pico2040/                # Pico 2040引脚定义
│   │   ├── stm32/                   # STM32引脚定义
│   │   └── mcu51/                   # 51单片机引脚定义
│   ├── hooks/                       # 自定义React Hooks
│   ├── stores/                      # 状态管理
│   ├── types/                       # TypeScript类型定义
│   └── utils/                       # 工具函数
├── public/                          # 静态资源
├── docs/                            # 项目文档
└── tests/                           # 测试文件
```

## 🚀 快速开始

### 环境要求

- Node.js >= 16.0.0
- npm >= 8.0.0 或 yarn >= 1.22.0

### 安装依赖

```bash
npm install
# 或
yarn install
```

### 本地开发

```bash
npm run dev
# 或
yarn dev
```

访问 http://localhost:5173 查看应用

### 构建生产版本

```bash
npm run build
# 或
yarn build
```

## 🔧 开发调试

### 调试模式

```bash
npm run dev:debug
```

### 代码检查

```bash
npm run lint
npm run lint:fix
```

### 类型检查

```bash
npm run type-check
```

## 📱 微信小程序支持

项目采用模块化设计，核心逻辑与UI分离，可以轻松移植到微信小程序：

- 核心引脚分配逻辑在 `src/utils/` 中
- 数据层在 `src/data/` 中
- UI组件可替换为小程序组件

## 🤝 贡献指南

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 🙏 致谢

- 感谢所有贡献者的支持
- 感谢开源社区提供的优秀工具和库

## 📞 联系我们

- 项目主页: https://github.com/eggfly/uPinly
- 问题反馈: https://github.com/eggfly/uPinly/issues
- 邮箱: [your-email@example.com]

---

⭐ 如果这个项目对你有帮助，请给我们一个星标！
