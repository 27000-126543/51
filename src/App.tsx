import { useState, useEffect } from 'react'
import { Layout, Menu, Badge, Avatar, Dropdown } from 'antd'
import {
  DashboardOutlined,
  ProjectOutlined,
  VideoCameraOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  PlayCircleOutlined,
  UploadOutlined,
  BarChartOutlined,
  FileExcelOutlined,
  TeamOutlined,
  UserOutlined,
  BellOutlined,
  SettingOutlined,
  LogoutOutlined
} from '@ant-design/icons'
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import Projects from './pages/Projects'
import ProjectDetail from './pages/ProjectDetail'
import Resources from './pages/Resources'
import ShootingPlan from './pages/ShootingPlan'
import ShootingExecution from './pages/ShootingExecution'
import Approvals from './pages/Approvals'
import Materials from './pages/Materials'
import PostProduction from './pages/PostProduction'
import Reports from './pages/Reports'
import GanttView from './pages/GanttView'
import { postApi, shootingApi } from './api'

const { Header, Sider, Content } = Layout

function App() {
  const [collapsed, setCollapsed] = useState(false)
  const [escalatedCount, setEscalatedCount] = useState(0)
  const [warningCount, setWarningCount] = useState(0)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    loadNotifications()
  }, [])

  const loadNotifications = async () => {
    try {
      const escalated = await postApi.escalated()
      setEscalatedCount(escalated.length)
    } catch (e) {}
  }

  const menuItems = [
    { key: '/', icon: <DashboardOutlined />, label: <Link to="/">仪表板</Link> },
    { key: '/projects', icon: <ProjectOutlined />, label: <Link to="/projects">项目管理</Link> },
    { key: '/resources', icon: <TeamOutlined />, label: <Link to="/resources">资源管理</Link> },
    { key: '/plans', icon: <CalendarOutlined />, label: <Link to="/plans">拍摄计划</Link> },
    { key: '/execution', icon: <PlayCircleOutlined />, label: <Link to="/execution">拍摄执行</Link> },
    { key: '/approvals', icon: <CheckCircleOutlined />, label: (
      <Link to="/approvals">
        审批中心
        {escalatedCount > 0 && (
          <Badge count={escalatedCount} style={{ marginLeft: 8 }} size="small" />
        )}
      </Link>
    )},
    { key: '/materials', icon: <UploadOutlined />, label: <Link to="/materials">素材管理</Link> },
    { key: '/post', icon: <VideoCameraOutlined />, label: <Link to="/post">后期制作</Link> },
    { key: '/gantt', icon: <BarChartOutlined />, label: <Link to="/gantt">甘特图</Link> },
    { key: '/reports', icon: <FileExcelOutlined />, label: <Link to="/reports">统计报表</Link> }
  ]

  const userMenu: any = {
    items: [
      { key: 'profile', icon: <UserOutlined />, label: '个人设置' },
      { key: 'settings', icon: <SettingOutlined />, label: '系统设置' },
      { type: 'divider' as any },
      { key: 'logout', icon: <LogoutOutlined />, label: '退出登录' }
    ]
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        theme="dark"
        width={220}
      >
        <div className="sider-logo">
          {collapsed ? '影视' : '🎬 影视智能调度'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          style={{ borderRight: 0 }}
        />
      </Sider>
      <Layout>
        <Header style={{
          background: '#fff',
          padding: '0 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 1px 4px rgba(0,0,0,0.08)'
        }}>
          <h2 style={{ margin: 0, fontSize: 18, color: '#1f1f1f' }}>
            大型影视制作公司项目进度与资源智能调度系统
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <Badge count={escalatedCount} size="small">
              <BellOutlined style={{ fontSize: 20, color: '#595959', cursor: 'pointer' }} />
            </Badge>
            <Dropdown menu={userMenu}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <Avatar size="small" icon={<UserOutlined />} />
                <span>制片人</span>
              </div>
            </Dropdown>
          </div>
        </Header>
        <Content>
          <div className="page-container">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/projects/:id" element={<ProjectDetail />} />
              <Route path="/resources" element={<Resources />} />
              <Route path="/plans" element={<ShootingPlan />} />
              <Route path="/execution" element={<ShootingExecution />} />
              <Route path="/approvals" element={<Approvals />} />
              <Route path="/materials" element={<Materials />} />
              <Route path="/post" element={<PostProduction />} />
              <Route path="/gantt" element={<GanttView />} />
              <Route path="/reports" element={<Reports />} />
            </Routes>
          </div>
        </Content>
      </Layout>
    </Layout>
  )
}

export default App
