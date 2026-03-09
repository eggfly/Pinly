import React from 'react'
import { Layout as AntLayout, Menu, Typography, Space } from 'antd'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { 
  HomeOutlined, 
  EyeOutlined, 
  WarningOutlined,
  SettingOutlined,
  GithubOutlined,
  RobotOutlined
} from '@ant-design/icons'

const { Header, Content, Footer } = AntLayout
const { Title } = Typography

interface LayoutProps {
  children: React.ReactNode
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation()
  const { t } = useTranslation()
  
  const menuItems = [
    {
      key: '/',
      icon: <HomeOutlined />,
      label: <Link to="/">{t('allocator.title')}</Link>,
    },
    {
      key: '/classic',
      icon: <SettingOutlined />,
      label: <Link to="/classic">{t('nav.classic')}</Link>,
    },
    {
      key: '/viewer',
      icon: <EyeOutlined />,
      label: <Link to="/viewer">{t('nav.viewer')}</Link>,
    },
    {
      key: '/conflict',
      icon: <WarningOutlined />,
      label: <Link to="/conflict">{t('nav.conflict')}</Link>,
    },
    {
      key: '/architect',
      icon: <RobotOutlined />,
      label: <Link to="/architect">硬件AI架构师</Link>,
    },
  ]

  return (
    <AntLayout className="min-h-screen">
      <Header className="bg-white shadow-sm border-b border-gray-200">
        <div className="flex items-center justify-between h-full max-w-7xl mx-auto px-4">
          <div className="flex items-center space-x-4">
            <Title level={3} className="!mb-0 text-primary-600">
              {t('app.name')}
            </Title>
            <span className="text-gray-500 text-sm">{t('app.tagline')}</span>
          </div>
          
          <Menu
            mode="horizontal"
            selectedKeys={[location.pathname]}
            items={menuItems}
            className="border-none bg-transparent"
          />
          
          <Space>
            <a 
              href="https://github.com/eggfly/uPinly" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-gray-600 hover:text-primary-600"
            >
              <GithubOutlined className="text-lg" />
            </a>
          </Space>
        </div>
      </Header>
      
      <Content className="flex-1">
        <div className="max-w-7xl mx-auto px-4 py-6">
          {children}
        </div>
      </Content>
      
      <Footer className="text-center bg-gray-50 border-t border-gray-200">
        <div className="max-w-7xl mx-auto">
          <p className="text-gray-600 mb-2">
            {t('footer.copyright')}
          </p>
          <p className="text-sm text-gray-500">
            {t('footer.supported')}
          </p>
        </div>
      </Footer>
    </AntLayout>
  )
}

export default Layout
