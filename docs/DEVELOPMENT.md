# 开发文档

## 本地开发环境搭建

### 环境要求

- Node.js >= 16.0.0
- npm >= 8.0.0 或 yarn >= 1.22.0
- Git

### 安装依赖

```bash
# 克隆项目
git clone https://github.com/eggfly/uPinPlanner.git
cd uPinPlanner

# 安装依赖
npm install
# 或使用 yarn
yarn install
```

### 启动开发服务器

```bash
# 启动开发服务器
npm run dev
# 或
yarn dev

# 服务器将在 http://localhost:5173 启动
```

### 调试模式

```bash
# 启动调试模式（包含更多调试信息）
npm run dev:debug
# 或
yarn dev:debug
```

## 项目结构说明

```
uPinPlanner/
├── src/
│   ├── components/          # React组件
│   │   ├── PinAllocator/   # 引脚分配器组件
│   │   │   ├── index.tsx   # 主组件
│   │   │   └── PinCard.tsx # 引脚卡片组件
│   │   ├── PinViewer/      # 引脚查看器组件
│   │   ├── ConflictChecker/ # 冲突检查组件
│   │   └── Layout/         # 布局组件
│   ├── data/               # 微控制器数据
│   │   ├── esp32/          # ESP32引脚定义
│   │   ├── pico2040/       # Pico 2040引脚定义
│   │   ├── stm32/          # STM32引脚定义
│   │   └── mcu51/          # 51单片机引脚定义
│   ├── hooks/              # 自定义React Hooks
│   ├── stores/             # 状态管理（Zustand）
│   ├── types/              # TypeScript类型定义
│   ├── utils/              # 工具函数
│   ├── App.tsx             # 主应用组件
│   ├── main.tsx            # 应用入口
│   └── index.css           # 全局样式
├── public/                 # 静态资源
├── docs/                   # 项目文档
├── tests/                  # 测试文件
├── package.json            # 项目配置
├── vite.config.ts          # Vite配置
├── tsconfig.json           # TypeScript配置
├── tailwind.config.js      # Tailwind CSS配置
└── README.md               # 项目说明
```

## 开发调试指南

### 1. 代码检查

```bash
# 运行ESLint检查
npm run lint

# 自动修复可修复的问题
npm run lint:fix

# TypeScript类型检查
npm run type-check
```

### 2. 测试

```bash
# 运行测试
npm run test

# 运行测试并生成覆盖率报告
npm run test:coverage

# 启动测试UI界面
npm run test:ui
```

### 3. 构建和预览

```bash
# 构建生产版本
npm run build

# 预览构建结果
npm run preview
```

### 4. 调试技巧

#### 浏览器调试

1. **React DevTools**: 安装React Developer Tools浏览器扩展
2. **Redux DevTools**: 虽然使用Zustand，但可以安装Redux DevTools来查看状态变化
3. **网络面板**: 检查API请求和响应
4. **控制台**: 查看console.log输出和错误信息

#### VS Code调试

1. 安装必要的扩展：
   - ES7+ React/Redux/React-Native snippets
   - TypeScript Importer
   - Tailwind CSS IntelliSense
   - ESLint

2. 配置调试环境：
   ```json
   // .vscode/launch.json
   {
     "version": "0.2.0",
     "configurations": [
       {
         "name": "Launch Chrome",
         "type": "chrome",
         "request": "launch",
         "url": "http://localhost:5173",
         "webRoot": "${workspaceFolder}/src"
       }
     ]
   }
   ```

#### 状态调试

使用Zustand的devtools中间件，可以在Redux DevTools中查看状态变化：

```typescript
// 在stores/usePinStore.ts中
import { devtools } from 'zustand/middleware'

export const usePinStore = create<PinStore>()(
  devtools(
    (set, get) => ({
      // store implementation
    }),
    {
      name: 'pin-store',
    }
  )
)
```

### 5. 性能优化

#### 组件优化

1. **使用React.memo**: 对于纯组件使用memo包装
2. **使用useMemo和useCallback**: 缓存计算结果和函数
3. **懒加载**: 使用React.lazy进行代码分割

```typescript
// 示例：懒加载组件
const PinViewer = React.lazy(() => import('./components/PinViewer'))
```

#### 状态管理优化

1. **选择器**: 只订阅需要的状态片段
2. **浅比较**: 避免不必要的重新渲染
3. **状态分离**: 将相关状态放在同一个store中

### 6. 常见问题解决

#### 依赖问题

```bash
# 清除node_modules和重新安装
rm -rf node_modules package-lock.json
npm install

# 或使用yarn
rm -rf node_modules yarn.lock
yarn install
```

#### TypeScript错误

1. **类型错误**: 检查类型定义是否正确
2. **导入错误**: 确保路径正确，使用绝对路径别名
3. **配置问题**: 检查tsconfig.json配置

#### 样式问题

1. **Tailwind CSS**: 确保类名正确，检查配置文件
2. **Ant Design**: 确保主题配置正确
3. **CSS冲突**: 检查样式优先级

### 7. 开发工作流

#### Git工作流

```bash
# 创建功能分支
git checkout -b feature/new-feature

# 提交更改
git add .
git commit -m "feat: add new feature"

# 推送分支
git push origin feature/new-feature

# 创建Pull Request
```

#### 代码规范

1. **提交信息**: 使用conventional commits格式
2. **代码格式**: 使用Prettier自动格式化
3. **类型安全**: 确保所有代码都有正确的类型定义

### 8. 部署

#### 本地构建测试

```bash
# 构建生产版本
npm run build

# 预览构建结果
npm run preview
```

#### 部署到GitHub Pages

```bash
# 安装gh-pages
npm install --save-dev gh-pages

# 添加部署脚本到package.json
"scripts": {
  "deploy": "gh-pages -d dist"
}

# 部署
npm run deploy
```

## 贡献指南

1. Fork项目
2. 创建功能分支
3. 提交更改
4. 推送到分支
5. 创建Pull Request

## 技术支持

如果遇到问题，请：

1. 查看本文档的常见问题部分
2. 搜索GitHub Issues
3. 创建新的Issue描述问题
4. 联系维护者

---

更多详细信息请参考项目README.md文件。
