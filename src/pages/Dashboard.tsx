import { useState, useEffect } from 'react'
import { Row, Col, Card, Progress, List, Tag, Table, Badge, Statistic, Empty } from 'antd'
import {
  PlayCircleOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  WarningOutlined,
  DollarOutlined,
  FileTextOutlined,
  RiseOutlined,
  ThunderboltOutlined
} from '@ant-design/icons'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import { projectApi, statsApi, postApi, shootingApi, materialApi } from '../api'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'

export default function Dashboard() {
  const navigate = useNavigate()
  const [stats, setStats] = useState<any>(null)
  const [escalated, setEscalated] = useState<any[]>([])
  const [projects, setProjects] = useState<any[]>([])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [s, e, p] = await Promise.all([
        statsApi.get(),
        postApi.escalated(),
        projectApi.list()
      ])
      setStats(s)
      setEscalated(e)
      setProjects(p)
    } catch (err) {
      console.error(err)
    }
  }

  const COLORS = ['#52c41a', '#1677ff', '#fa8c16', '#ff4d4f', '#722ed1']

  const pieData = stats?.scenesByStatus?.map((s: any) => ({
    name: s.status,
    value: s.count
  })) || []

  const progressData = stats?.progressByDate?.slice(-14) || []

  const departmentData = stats?.departmentStats || []

  const completedCount = stats?.plansByStatus?.find((s: any) => s.status === 'completed')?.count || 0
  const totalCount = stats?.plansByStatus?.reduce((a: number, b: any) => a + b.count, 0) || 0
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  return (
    <div>
      <Row gutter={[16, 16]}>
        <Col span={6}>
          <div className="stat-card">
            <div className="stat-label">项目总数</div>
            <div className="stat-value">{projects.length}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileTextOutlined style={{ color: '#1677ff' }} />
              <span style={{ color: '#8c8c8c', fontSize: 12 }}>进行中 {projects.filter(p => p.status === 'shooting').length}</span>
            </div>
          </div>
        </Col>
        <Col span={6}>
          <div className="stat-card">
            <div className="stat-label">拍摄进度</div>
            <div className="stat-value">{progressPercent}%</div>
            <Progress percent={progressPercent} showInfo={false} size="small" />
          </div>
        </Col>
        <Col span={6}>
          <div className="stat-card">
            <div className="stat-label">总预算</div>
            <div className="stat-value">¥{(stats?.totalBudget?.total || 0).toLocaleString()}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <DollarOutlined style={{ color: '#52c41a' }} />
              <span style={{ color: '#8c8c8c', fontSize: 12 }}>额外费用 ¥{(stats?.extraCost?.total || 0).toFixed(0)}</span>
            </div>
          </div>
        </Col>
        <Col span={6}>
          <div className="stat-card">
            <div className="stat-label">待处理升级通知</div>
            <div className="stat-value" style={{ color: escalated.length > 0 ? '#ff4d4f' : '#52c41a' }}>
              {escalated.length}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ThunderboltOutlined style={{ color: escalated.length > 0 ? '#ff4d4f' : '#52c41a' }} />
              <span style={{ color: '#8c8c8c', fontSize: 12 }}>
                {escalated.length > 0 ? '需项目经理立即处理' : '运行正常'}
              </span>
            </div>
          </div>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={16}>
          <Card title="拍摄进度趋势（近14天）" size="small">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={progressData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="plan_date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="completed" stroke="#52c41a" name="已完成" strokeWidth={2} />
                <Line type="monotone" dataKey="total" stroke="#1677ff" name="计划总数" strokeWidth={2} strokeDasharray="5 5" />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col span={8}>
          <Card title="场景状态分布" size="small">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {pieData.map((_: any, index: number) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={12}>
          <Card
            title="各部门效率统计"
            size="small"
            extra={<a onClick={() => navigate('/reports')}>查看详情</a>}
          >
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={departmentData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="department" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="efficiency" fill="#1677ff" name="效率(%)" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col span={12}>
          <Card
            title="超期任务预警"
            size="small"
            extra={<a onClick={() => navigate('/approvals')}>处理</a>}
          >
            {escalated.length === 0 ? (
              <Empty description="暂无超期任务" image={Empty.PRESENTED_IMAGE_SIMPLE} />
            ) : (
              <List
                dataSource={escalated.slice(0, 5)}
                renderItem={(item: any) => (
                  <List.Item
                    style={{ cursor: 'pointer', padding: '8px 0' }}
                    onClick={() => navigate('/post')}
                  >
                    <List.Item.Meta
                      avatar={
                        <Badge status="error" />
                      }
                      title={
                        <span>
                          {item.name}
                          <Tag color="red" style={{ marginLeft: 8 }}>
                            Lv.{item.escalation_level} 升级
                          </Tag>
                        </span>
                      }
                      description={
                        <div>
                          <div>项目：{item.project_name} | 负责人：{item.assignee_name}</div>
                          <div style={{ color: '#ff4d4f' }}>{item.escalation_message}</div>
                        </div>
                      }
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={24}>
          <Card title="项目列表" size="small">
            <Table
              size="small"
              dataSource={projects}
              rowKey="id"
              pagination={{ pageSize: 5 }}
              onRow={(record) => ({
                onClick: () => navigate(`/projects/${record.id}`),
                style: { cursor: 'pointer' }
              })}
              columns={[
                { title: '项目名称', dataIndex: 'name' },
                { title: '类型', dataIndex: 'type', width: 120 },
                { title: '预算', dataIndex: 'budget', width: 140, render: v => `¥${(v || 0).toLocaleString()}` },
                { title: '拍摄周期', dataIndex: 'shooting_cycle', width: 100, render: v => `${v}天` },
                { title: '开始日期', dataIndex: 'start_date', width: 120 },
                { title: '结束日期', dataIndex: 'end_date', width: 120 },
                {
                  title: '状态',
                  dataIndex: 'status',
                  width: 100,
                  render: (v) => {
                    const map: any = {
                      planning: { color: 'blue', text: '策划中' },
                      shooting: { color: 'green', text: '拍摄中' },
                      post: { color: 'orange', text: '后期中' },
                      completed: { color: 'default', text: '已完成' }
                    }
                    return <Tag color={map[v]?.color}>{map[v]?.text || v}</Tag>
                  }
                }
              ]}
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
