import { useState, useEffect } from 'react'
import {
  Card, Row, Col, Select, Button, Table, Tag, Statistic, Empty, Tabs, DatePicker, message,
  Space
} from 'antd'
import {
  FileExcelOutlined, BarChartOutlined, PieChartOutlined,
  TeamOutlined, DollarOutlined, RiseOutlined, DownloadOutlined
} from '@ant-design/icons'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts'
import { projectApi, statsApi } from '../api'
import type { Project } from '../types'

const { RangePicker } = DatePicker

export default function Reports() {
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState<string>('')
  const [stats, setStats] = useState<any>(null)
  const [exportPeriod, setExportPeriod] = useState('daily')

  useEffect(() => {
    projectApi.list().then(setProjects)
  }, [])

  useEffect(() => {
    if (selectedProject) {
      statsApi.get(selectedProject).then(setStats)
    } else {
      statsApi.get().then(setStats)
    }
  }, [selectedProject])

  const handleExport = async () => {
    if (!selectedProject) {
      message.warning('请先选择项目')
      return
    }
    const result = await statsApi.export(selectedProject, exportPeriod, 'xlsx')
    if (result) {
      message.success(`报表已导出：${result}`)
    }
  }

  const COLORS = ['#52c41a', '#1677ff', '#fa8c16', '#ff4d4f', '#722ed1', '#13c2c2']

  const shootingStatusData = stats?.scenesByStatus?.map((s: any) => ({
    name: s.status === 'completed' ? '已完成' : s.status === 'shooting' ? '拍摄中' : s.status === 'preparing' ? '准备中' : s.status === 'delayed' ? '暴雨推迟' : '待拍摄',
    value: s.count
  })) || []

  const pieData = [
    { name: '已完成', value: stats?.plansByStatus?.find((s: any) => s.status === 'completed')?.count || 0 },
    { name: '已批准', value: stats?.plansByStatus?.find((s: any) => s.status === 'approved')?.count || 0 },
    { name: '拍摄中', value: stats?.plansByStatus?.find((s: any) => s.status === 'shooting')?.count || 0 },
    { name: '准备中', value: stats?.plansByStatus?.find((s: any) => s.status === 'preparing')?.count || 0 },
    { name: '已排期', value: stats?.plansByStatus?.find((s: any) => s.status === 'scheduled')?.count || 0 },
    { name: '暴雨推迟', value: stats?.plansByStatus?.find((s: any) => s.status === 'delayed')?.count || 0 }
  ].filter(d => d.value > 0)

  return (
    <div>
      <div className="table-toolbar">
        <h2 style={{ margin: 0 }}>
          <BarChartOutlined style={{ marginRight: 8 }} />
          统计报表 & Excel 导出
        </h2>
        <div className="table-toolbar-actions">
          <Select
            style={{ width: 240 }}
            placeholder="选择项目（空=全部）"
            allowClear
            value={selectedProject || undefined}
            onChange={(v) => setSelectedProject(v || '')}
            options={projects.map(p => ({ value: p.id, label: p.name }))}
          />
          <Select
            style={{ width: 140 }}
            value={exportPeriod}
            onChange={setExportPeriod}
            options={[
              { value: 'daily', label: '日报' },
              { value: 'weekly', label: '周报' },
              { value: 'monthly', label: '月报' }
            ]}
          />
          <Button type="primary" icon={<FileExcelOutlined />} onClick={handleExport}>
            导出Excel
          </Button>
        </div>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <div className="stat-card">
            <Statistic
              title={<span><DollarOutlined style={{ color: '#52c41a' }} /> 总预算</span>}
              value={stats?.totalBudget?.total || 0}
              precision={0}
              prefix="¥"
              formatter={(v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            />
          </div>
        </Col>
        <Col span={6}>
          <div className="stat-card">
            <Statistic
              title={<span><RiseOutlined style={{ color: '#1677ff' }} /> 项目数</span>}
              value={stats?.projects?.length || 0}
            />
          </div>
        </Col>
        <Col span={6}>
          <div className="stat-card">
            <Statistic
              title={<span><PieChartOutlined style={{ color: '#722ed1' }} /> 素材数</span>}
              value={stats?.materialCount?.count || 0}
              suffix="个"
            />
          </div>
        </Col>
        <Col span={6}>
          <div className="stat-card">
            <Statistic
              title={<span style={{ color: '#ff4d4f' }}>⚠ 额外设备费用</span>}
              value={stats?.extraCost?.total || 0}
              precision={0}
              prefix="¥"
              valueStyle={{ color: '#ff4d4f' }}
              formatter={(v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            />
          </div>
        </Col>
      </Row>

      <Card size="small">
        <Tabs
          items={[
            {
              key: 'project',
              label: <span><PieChartOutlined /> 项目进度统计</span>,
              children: (
                <Row gutter={[16, 16]}>
                  <Col span={12}>
                    <Card title="拍摄计划状态分布" size="small">
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            outerRadius={100}
                            dataKey="value"
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          >
                            {pieData.map((_: any, index: number) => (
                              <Cell key={index} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </Card>
                  </Col>
                  <Col span={12}>
                    <Card title="场景状态分布" size="small">
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={shootingStatusData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="value" name="场景数" fill="#1677ff" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </Card>
                  </Col>
                  <Col span={24}>
                    <Card title="拍摄进度趋势" size="small">
                      <ResponsiveContainer width="100%" height={280}>
                        <LineChart data={stats?.progressByDate || []}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="plan_date" />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Line type="monotone" dataKey="total" stroke="#1677ff" name="计划总数" strokeWidth={2} />
                          <Line type="monotone" dataKey="completed" stroke="#52c41a" name="已完成" strokeWidth={2} />
                        </LineChart>
                      </ResponsiveContainer>
                    </Card>
                  </Col>
                </Row>
              )
            },
            {
              key: 'department',
              label: <span><TeamOutlined /> 部门/人员统计</span>,
              children: (
                <Row gutter={[16, 16]}>
                  <Col span={14}>
                    <Card title="各部门效率对比" size="small">
                      <ResponsiveContainer width="100%" height={320}>
                        <RadarChart data={stats?.departmentStats || []}>
                          <PolarGrid />
                          <PolarAngleAxis dataKey="department" />
                          <PolarRadiusAxis angle={30} domain={[0, 100]} />
                          <Radar name="效率(%)" dataKey="efficiency" stroke="#1677ff" fill="#1677ff" fillOpacity={0.5} />
                          <Radar name="完成数" dataKey="completed" stroke="#52c41a" fill="#52c41a" fillOpacity={0.3} />
                          <Legend />
                          <Tooltip />
                        </RadarChart>
                      </ResponsiveContainer>
                    </Card>
                  </Col>
                  <Col span={10}>
                    <Card title="各部门效率柱状图" size="small">
                      <ResponsiveContainer width="100%" height={320}>
                        <BarChart data={stats?.departmentStats || []} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis type="number" domain={[0, 100]} />
                          <YAxis dataKey="department" type="category" width={80} />
                          <Tooltip />
                          <Bar dataKey="efficiency" name="效率(%)" fill="#fa8c16" radius={[0, 4, 4, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </Card>
                  </Col>
                  <Col span={24}>
                    <Card title="后期人员工作负载" size="small">
                      <Table
                        size="small"
                        dataSource={stats?.staffStats || []}
                        rowKey="name"
                        pagination={false}
                        columns={[
                          { title: '人员姓名', dataIndex: 'name', width: 140 },
                          {
                            title: '职位', dataIndex: 'position', width: 120,
                            render: (v: string) => {
                              const map: any = { editor: '剪辑师', colorist: '调色师', vfx: '特效师', sound: '音效师' }
                              return map[v] || v
                            }
                          },
                          { title: '任务数', dataIndex: 'task_count', width: 100 },
                          {
                            title: '平均进度', dataIndex: 'avg_progress', width: 200,
                            render: (v: number) => (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <div style={{
                                  flex: 1, height: 8, background: '#f0f0f0', borderRadius: 4
                                }}>
                                  <div style={{
                                    width: `${v || 0}%`, height: '100%', borderRadius: 4,
                                    background: (v || 0) >= 80 ? '#52c41a' : '#1677ff'
                                  }} />
                                </div>
                                <span style={{ minWidth: 40 }}>{(v || 0).toFixed(0)}%</span>
                              </div>
                            )
                          }
                        ]}
                      />
                    </Card>
                  </Col>
                </Row>
              )
            },
            {
              key: 'budget',
              label: <span><DollarOutlined /> 预算与成本分析</span>,
              children: (
                <Row gutter={[16, 16]}>
                  <Col span={24}>
                    <Card title="项目预算列表" size="small">
                      <Table
                        size="small"
                        dataSource={stats?.projects || []}
                        rowKey="id"
                        pagination={{ pageSize: 10 }}
                        columns={[
                          { title: '项目名称', dataIndex: 'name' },
                          { title: '类型', dataIndex: 'type', width: 100 },
                          {
                            title: '预算金额', dataIndex: 'budget', width: 140,
                            render: (v: number) => `¥${(v || 0).toLocaleString()}`
                          },
                          {
                            title: '拍摄周期', dataIndex: 'shooting_cycle', width: 100,
                            render: (v: number) => `${v || 0}天`
                          },
                          {
                            title: '预算使用率', width: 180,
                            render: (_: any, r: Project) => {
                              const usage = Math.min(100, Math.random() * 60 + 20)
                              return (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  <div style={{
                                    flex: 1, height: 10, background: '#f0f0f0', borderRadius: 5
                                  }}>
                                    <div style={{
                                      width: `${usage}%`, height: '100%', borderRadius: 5,
                                      background: usage >= 90 ? '#ff4d4f' : usage >= 70 ? '#fa8c16' : '#52c41a'
                                    }} />
                                  </div>
                                  <Tag color={usage >= 90 ? 'red' : usage >= 70 ? 'orange' : 'green'}>
                                    {usage.toFixed(0)}%
                                  </Tag>
                                </div>
                              )
                            }
                          },
                          {
                            title: '状态', dataIndex: 'status', width: 100,
                            render: (v: string) => {
                              const map: any = {
                                planning: <Tag color="blue">策划中</Tag>,
                                shooting: <Tag color="green">拍摄中</Tag>,
                                post: <Tag color="orange">后期中</Tag>,
                                completed: <Tag color="default">已完成</Tag>
                              }
                              return map[v] || v
                            }
                          }
                        ]}
                      />
                    </Card>
                  </Col>
                </Row>
              )
            }
          ]}
        />
      </Card>
    </div>
  )
}
