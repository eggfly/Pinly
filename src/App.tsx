import { Routes, Route } from 'react-router-dom'
import { ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import Layout from './components/Layout'
import PinAllocator from './components/PinAllocator'
import PinViewer from './components/PinViewer'
import ConflictChecker from './components/ConflictChecker'
import InteractivePinAllocator from './components/InteractivePinAllocator'
import ChipDemo from './components/ChipDemo'

function App() {
  return (
    <ConfigProvider locale={zhCN}>
      <div className="min-h-screen bg-gray-50">
        <Layout>
          <Routes>
            <Route path="/" element={<InteractivePinAllocator />} />
            <Route path="/classic" element={<PinAllocator />} />
            <Route path="/viewer" element={<PinViewer />} />
            <Route path="/conflict" element={<ConflictChecker />} />
            <Route path="/demo" element={<ChipDemo />} />
          </Routes>
        </Layout>
      </div>
    </ConfigProvider>
  )
}

export default App
