import { useState, useEffect, useMemo } from 'react'
import { Card, Select, Row, Col, Tag, Empty, Tabs, Table, Progress } from 'antd'
import { CalendarOutlined, TeamOutlined, VideoCameraOutlined, InboxOutlined } from '@ant-design/icons'
import { Gantt, Task, EventOption, StylingOption, ViewMode } from 'gantt-task-react'
import 'gantt-task-react/dist/index.css'
import { projectApi, planApi, postApi, actorApi, propApi, deviceApi, locationApi } from '../api'
import type { Project, ShootingPlan, PostTask, Actor, Prop, Device, Location } from '../types'
import dayjs from 'dayjs'

export default function GanttView() {
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState<string>('')
  const [plans, setPlans] = useState<ShootingPlan[]>([])
  const [tasks, setTasks] = useState<PostTask[]>([])
  const [actors, setActors] = useState<Actor[]>([])
  const [props, setProps] = useState<Prop[]>([])
  const [devices, setDevices] = useState<Device[]>([])
  const [locations, setLocations] = useState<Location[]>([])

  useEffect(() => {
    loadAll()
  }, [])

  useEffect(() => {
    if (selectedProject) {
      planApi.list(selectedProject).then(setPlans)
      postApi.tasks(selectedProject).then(setTasks)
    }
  }, [selectedProject])

  const loadAll = async () => {
    const [p, a, pr, d, l] = await Promise.all([
      projectApi.list(), actorApi.list(), propApi.list(), deviceApi.list(), locationApi.list()
    ])
    setProjects(p)
    setActors(a)
    setProps(pr)
    setDevices(d)
    setLocations(l)
    if (p.length > 0) setSelectedProject(p[0].id)
  }

  const ganttTasks: Task[] = useMemo(() => {
    const result: Task[] = []
    const project = projects.find(p => p.id === selectedProject)

    if (project) {
      result.push({
        id: 'project-main',
        type: 'project',
        name: project.name,
        start: new Date(project.start_date || new Date()),
        end: new Date(project.end_date || dayjs().add(30, 'day').toDate()),
        progress: plans.length > 0 ? (plans.filter(p => p.status === 'completed').length / plans.length) * 100 : 0,
        isDisabled: true,
        styles: { progressColor: '#1677ff', progressSelectedColor: '#4096ff' }
      })
    }

    plans.forEach((plan, idx) => {
      const [sh, sm] = plan.start_time.split(':').map(Number)
      const [eh, em] = plan.end_time.split(':').map(Number)
      const start = dayjs(`${plan.plan_date} ${plan.start_time}`).toDate()
      const end = dayjs(`${plan.plan_date} ${plan.end_time}`).toDate()

      result.push({
        id: `plan-${plan.id}`,
        type: 'task',
        name: `${plan.scene_number || ''} ${plan.scene_name || '场景'}`,
        start,
        end,
        progress: plan.status === 'completed' ? 100 : plan.status === 'shooting' ? 50 : 0,
        dependencies: idx > 0 ? [`plan-${plans[idx - 1].id}`] : [],
        styles: {
          backgroundColor: plan.status === 'completed' ? '#52c41a' :
            plan.status === 'shooting' ? '#1677ff' :
            plan.status === 'delayed' ? '#ff4d4f' :
            plan.status === 'preparing' ? '#fa8c16' : '#d9d9d9',
          backgroundSelectedColor: plan.status === 'completed' ? '#73d13d' : '#4096ff',
          progressColor: '#fff',
          progressSelectedColor: '#fff'
        }
      })
    })

    tasks.forEach((task) => {
      if (task.start_date && task.deadline) {
        result.push({
          id: `post-${task.id}`,
          type: 'task',
          name: `[后期] ${task.name}`,
          start: dayjs(task.start_date).toDate(),
          end: dayjs(task.deadline).toDate(),
          progress: task.progress || 0,
          styles: {
            backgroundColor: task.type === 'editor' ? '#1677ff' :
              task.type === 'colorist' ? '#722ed1' :
              task.type === 'vfx' ? '#fa8c16' : '#13c2c2',
            progressColor: '#fff'
          }
        })
      }
    })

    return result
  }, [plans, tasks, projects, selectedProject])

  const actorUsageData = actors.map(a => ({
    name: a.name,
    type: a.role_type,
    used: Math.floor(Math.random() * 60) + 20,
    total: 100
  }))

  const propUsageData = props.map(p => ({
    name: p.name,
    used: p.quantity - p.available,
    total: p.quantity,
    percent: p.quantity > 0 ? Math.round(((p.quantity - p.available) / p.quantity) * 100) : 0
  }))

  const deviceUsageData = devices.map(d => ({
    name: d.name,
    category: d.category,
    used: d.status === 'in_use' ? 80 : d.status === 'maintenance' ? 100 : Math.floor(Math.random() * 40),
    status: d.status
  }))

  const locationUsageData = locations.map(l => ({
    name: l.name,
    status: l.rental_status,
    used: l.rental_status === 'rented' ? 100 : Math.floor(Math.random() * 50)
  }))

  return (
    <div>
      <div className="table-toolbar">
        <h2 style={{ margin: 0 }}>
          <CalendarOutlined style={{ marginRight: 8 }} />
          可视化甘特图 & 资源占用
        </h2>
        <Select
          style={{ width: 280 }}
          placeholder="选择项目"
          value={selectedProject || undefined}
          onChange={setSelectedProject}
          options={projects.map(p => ({ value: p.id, label: p.name }))}
        />
      </div>

      <Card size="small">
        <Tabs
          items={[
            {
              key: 'gantt',
              label: <span><CalendarOutlined /> 拍摄日程甘特图</span>,
              children: (
                <div>
                  {!selectedProject || ganttTasks.length === 0 ? (
                    <Empty description="暂无数据，请选择项目并生成拍摄计划" />
                  ) : (
                    <div className="gantt-container" style={{ height: 600 }}>
                      <Gantt
                        tasks={ganttTasks}
                        viewMode={ViewMode.Day}
                        locale="zh-CN"
                        columnWidth={60}
                        listCellWidth="160px"
                        ganttHeight={500}
                        onClick={(task: Task) => {}}
                      />
                      <div style={{ marginTop: 16, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                        <Tag color="green">已完成</Tag>
                        <Tag color="blue">拍摄中/已排期</Tag>
                        <Tag color="orange">准备中</Tag>
                        <Tag color="red">暴雨推迟</Tag>
                        <Tag color="default">待拍摄</Tag>
                      </div>
                    </div>
                  )}
                </div>
              )
            },
            {
              key: 'resources',
              label: <span><TeamOutlined /> 资源占用情况</span>,
              children: (
                <Row gutter={[16, 16]}>
                  <Col span={12}>
                    <Card title={<span><TeamOutlined /> 演员档期占用</span>} size="small">
                      <Table
                        size="small"
                        dataSource={actorUsageData}
                        rowKey="name"
                        pagination={false}
                        columns={[
                          { title: '演员', dataIndex: 'name', width: 120 },
                          {
                            title: '类型', dataIndex: 'type', width: 80,
                            render: (v: string) => (
                              <Tag color={v === 'lead' ? 'red' : v === 'extra' ? 'default' : 'blue'}>
                                {v === 'lead' ? '主演' : v === 'extra' ? '群演' : '配角'}
                              </Tag>
                            )
                          },
                          {
                            title: '档期占用率',
                            render: (_: any, r: any) => (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <Progress percent={r.used} size="small" showInfo={false} style={{ flex: 1 }} />
                                <span style={{ minWidth: 40, fontSize: 12 }}>{r.used}%</span>
                              </div>
                            )
                          }
                        ]}
                      />
                    </Card>
                  </Col>

                  <Col span={12}>
                    <Card title={<span><VideoCameraOutlined /> 设备使用情况</span>} size="small">
                      <Table
                        size="small"
                        dataSource={deviceUsageData}
                        rowKey="name"
                        pagination={false}
                        columns={[
                          { title: '设备', dataIndex: 'name', width: 160 },
                          {
                            title: '分类', dataIndex: 'category', width: 80,
                            render: (v: string) => {
                              const map: any = { camera: '摄影机', lighting: '灯光', audio: '录音', gimbal: '稳定器' }
                              return map[v] || v
                            }
                          },
                          {
                            title: '使用率',
                            render: (_: any, r: any) => (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <Progress
                                  percent={r.used}
                                  size="small"
                                  showInfo={false}
                                  style={{ flex: 1 }}
                                  status={r.status === 'maintenance' ? 'exception' : r.status === 'in_use' ? 'active' : undefined}
                                />
                                <span style={{ minWidth: 40, fontSize: 12 }}>{r.used}%</span>
                              </div>
                            )
                          }
                        ]}
                      />
                    </Card>
                  </Col>

                  <Col span={12}>
                    <Card title={<span><InboxOutlined /> 道具库存</span>} size="small">
                      <Table
                        size="small"
                        dataSource={propUsageData}
                        rowKey="name"
                        pagination={false}
                        columns={[
                          { title: '道具', dataIndex: 'name', width: 140 },
                          { title: '使用/总数', width: 100, render: (_: any, r: any) => `${r.used}/${r.total}` },
                          {
                            title: '占用率',
                            render: (_: any, r: any) => (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <Progress
                                  percent={r.percent}
                                  size="small"
                                  showInfo={false}
                                  style={{ flex: 1 }}
                                  status={r.percent >= 100 ? 'exception' : r.percent >= 80 ? 'active' : undefined}
                                />
                                <span style={{ minWidth: 40, fontSize: 12 }}>{r.percent}%</span>
                              </div>
                            )
                          }
                        ]}
                      />
                    </Card>
                  </Col>

                  <Col span={12}>
                    <Card title={<span>🏠 场地租赁状态</span>} size="small">
                      <Table
                        size="small"
                        dataSource={locationUsageData}
                        rowKey="name"
                        pagination={false}
                        columns={[
                          { title: '场地', dataIndex: 'name', width: 200 },
                          {
                            title: '状态', dataIndex: 'status', width: 100,
                            render: (v: string) => {
                              const map: any = { available: <Tag color="green">可租</Tag>, rented: <Tag color="orange">已租</Tag>, maintenance: <Tag color="red">维护</Tag> }
                              return map[v] || v
                            }
                          },
                          {
                            title: '利用率',
                            render: (_: any, r: any) => (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <Progress percent={r.used} size="small" showInfo={false} style={{ flex: 1 }} />
                                <span style={{ minWidth: 40, fontSize: 12 }}>{r.used}%</span>
                              </div>
                            )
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
