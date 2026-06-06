import { useState, useEffect } from 'react'
import {
  Tabs, Table, Button, Tag, Space, Modal, Form, Input, Select, InputNumber,
  Progress, message, Card, Row, Col, List, Tooltip
} from 'antd'
import {
  TeamOutlined, EditOutlined as ScissorIcon, PartitionOutlined, ThunderboltOutlined,
  NotificationOutlined, PlusOutlined, EditOutlined, UserOutlined
} from '@ant-design/icons'
import { projectApi, postApi } from '../api'
import type { Project, PostTask, PostStaff } from '../types'

export default function PostProduction() {
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState<string>('')
  const [tasks, setTasks] = useState<PostTask[]>([])
  const [staff, setStaff] = useState<PostStaff[]>([])
  const [taskModal, setTaskModal] = useState(false)
  const [staffModal, setStaffModal] = useState(false)
  const [editingTask, setEditingTask] = useState<PostTask | null>(null)
  const [form] = Form.useForm()
  const [staffForm] = Form.useForm()

  useEffect(() => {
    loadInitial()
  }, [])

  useEffect(() => {
    if (selectedProject) {
      loadTasks()
    }
  }, [selectedProject])

  const loadInitial = async () => {
    const [p, s] = await Promise.all([projectApi.list(), postApi.staff()])
    setProjects(p)
    setStaff(s)
  }

  const loadTasks = async () => {
    const t = await postApi.tasks(selectedProject)
    setTasks(t)
  }

  const handleAutoAssign = async () => {
    if (!selectedProject) {
      message.warning('请先选择项目')
      return
    }
    try {
      const result = await postApi.autoAssign(selectedProject)
      message.success(`成功分配 ${result.length} 个后期任务`)
      loadTasks()
    } catch (e: any) {
      message.error(e.message)
    }
  }

  const openTask = (task?: PostTask) => {
    setEditingTask(task || null)
    form.setFieldsValue(task || {})
    setTaskModal(true)
  }

  const openStaff = () => {
    staffForm.resetFields()
    setStaffModal(true)
  }

  const handleSubmitTask = async (values: any) => {
    if (editingTask) {
      await postApi.updateTask(editingTask.id, values)
      message.success('任务更新成功')
    }
    setTaskModal(false)
    loadTasks()
  }

  const handleCreateStaff = async (values: any) => {
    await postApi.createStaff(values)
    message.success('人员添加成功')
    setStaffModal(false)
    loadInitial()
  }

  const typeIcons: any = {
    editor: <ScissorIcon />,
    colorist: <PartitionOutlined />,
    vfx: <ThunderboltOutlined />,
    sound: <NotificationOutlined />
  }

  const typeLabels: any = {
    editor: '剪辑',
    colorist: '调色',
    vfx: '特效',
    sound: '音效'
  }

  const taskColumns = [
    {
      title: '类型', dataIndex: 'type', width: 80,
      render: (v: string) => (
        <Tag icon={typeIcons[v]} color={v === 'editor' ? 'blue' : v === 'colorist' ? 'purple' : v === 'vfx' ? 'orange' : 'cyan'}>
          {typeLabels[v] || v}
        </Tag>
      )
    },
    { title: '任务名称', dataIndex: 'name' },
    { title: '负责人', dataIndex: 'assignee_name', width: 100 },
    {
      title: '技能要求', dataIndex: 'skill_required', width: 100,
      render: (v: number) => (
        <Space>
          {Array.from({ length: 5 }).map((_, i) => (
            <UserOutlined key={i} style={{ color: i < v ? '#faad14' : '#d9d9d9' }} />
          ))}
        </Space>
      )
    },
    {
      title: '优先级', dataIndex: 'priority', width: 80,
      render: (v: string) => {
        const map: any = { high: <Tag color="red">高</Tag>, medium: <Tag color="orange">中</Tag>, low: <Tag color="blue">低</Tag> }
        return map[v]
      }
    },
    { title: '截止日期', dataIndex: 'deadline', width: 110 },
    {
      title: '状态', dataIndex: 'status', width: 100,
      render: (v: string) => {
        const map: any = {
          pending: <Tag>待开始</Tag>,
          in_progress: <Tag color="blue">进行中</Tag>,
          review: <Tag color="orange">审核中</Tag>,
          completed: <Tag color="green">已完成</Tag>,
          delayed: <Tag color="red">已超期</Tag>
        }
        return map[v] || v
      }
    },
    {
      title: '进度', width: 150,
      render: (_: any, r: PostTask) => (
        <Tooltip title={`${r.progress || 0}%`}>
          <Progress
            percent={r.progress || 0}
            size="small"
            status={r.escalated ? 'exception' : (r.progress || 0) >= 100 ? 'success' : 'active'}
          />
        </Tooltip>
      )
    },
    {
      title: '升级', dataIndex: 'escalated', width: 80,
      render: (v: number, r: any) => v ? <Tag color="red">Lv.{r.escalation_level}</Tag> : <Tag>-</Tag>
    },
    {
      title: '操作', width: 120,
      render: (_: any, r: PostTask) => (
        <Button size="small" icon={<EditOutlined />} onClick={() => openTask(r)}>更新</Button>
      )
    }
  ]

  const completedCount = tasks.filter(t => t.status === 'completed').length
  const inProgressCount = tasks.filter(t => t.status === 'in_progress').length
  const delayedCount = tasks.filter(t => t.escalated === 1).length

  return (
    <div>
      <div className="table-toolbar">
        <h2 style={{ margin: 0 }}>后期制作管理</h2>
        <div className="table-toolbar-actions">
          <Select
            style={{ width: 240 }}
            placeholder="选择项目"
            value={selectedProject || undefined}
            onChange={setSelectedProject}
            options={projects.map(p => ({ value: p.id, label: p.name }))}
          />
          <Button onClick={openStaff}>
            <TeamOutlined /> 人员管理
          </Button>
          <Button type="primary" onClick={handleAutoAssign} disabled={!selectedProject}>
            <ThunderboltOutlined /> 智能分配任务
          </Button>
        </div>
      </div>

      {!selectedProject ? (
        <div className="empty-state">
          <div className="empty-icon"><ScissorIcon /></div>
          <p>请选择项目管理后期制作</p>
        </div>
      ) : (
        <Card size="small">
          <Tabs
            items={[
              {
                key: 'tasks',
                label: <span>📋 任务看板 ({tasks.length})</span>,
                children: (
                  <div>
                    <Row gutter={16} style={{ marginBottom: 16 }}>
                      <Col span={6}>
                        <div className="stat-card">
                          <div className="stat-label">任务总数</div>
                          <div className="stat-value">{tasks.length}</div>
                        </div>
                      </Col>
                      <Col span={6}>
                        <div className="stat-card">
                          <div className="stat-label">进行中</div>
                          <div className="stat-value" style={{ color: '#1677ff' }}>{inProgressCount}</div>
                        </div>
                      </Col>
                      <Col span={6}>
                        <div className="stat-card">
                          <div className="stat-label">已完成</div>
                          <div className="stat-value" style={{ color: '#52c41a' }}>{completedCount}</div>
                        </div>
                      </Col>
                      <Col span={6}>
                        <div className="stat-card">
                          <div className="stat-label">超期升级</div>
                          <div className="stat-value" style={{ color: delayedCount > 0 ? '#ff4d4f' : '#52c41a' }}>
                            {delayedCount}
                          </div>
                        </div>
                      </Col>
                    </Row>
                    {tasks.length === 0 ? (
                      <div className="empty-state">
                        <div className="empty-icon"><PlusOutlined /></div>
                        <p>暂无后期任务</p>
                        <Button type="primary" style={{ marginTop: 12 }} onClick={handleAutoAssign}>
                          <ThunderboltOutlined /> 智能分配任务
                        </Button>
                      </div>
                    ) : (
                      <Table
                        size="small"
                        rowKey="id"
                        dataSource={tasks}
                        columns={taskColumns}
                        pagination={{ pageSize: 10 }}
                      />
                    )}
                  </div>
                )
              },
              {
                key: 'staff',
                label: <span><TeamOutlined /> 人员技能 ({staff.length})</span>,
                children: (
                  <div>
                    <div style={{ marginBottom: 12 }}>
                      <Button type="primary" icon={<PlusOutlined />} onClick={openStaff}>添加人员</Button>
                    </div>
                    <Row gutter={[12, 12]}>
                      {staff.map(s => (
                        <Col span={8} key={s.id}>
                          <Card size="small" title={
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span>
                                <UserOutlined style={{ marginRight: 6 }} />
                                {s.name}
                              </span>
                              <Tag color="blue">{s.position === 'editor' ? '剪辑师' : s.position === 'colorist' ? '调色师' : s.position === 'vfx' ? '特效师' : s.position === 'sound' ? '音效师' : s.position}</Tag>
                            </div>
                          }>
                            <div style={{ marginBottom: 8 }}>
                              <span style={{ marginRight: 8 }}>技能等级：</span>
                              {Array.from({ length: 5 }).map((_, i) => (
                                <UserOutlined key={i} style={{ color: i < s.skill_level ? '#faad14' : '#d9d9d9' }} />
                              ))}
                              <span style={{ marginLeft: 8 }}>Lv.{s.skill_level}</span>
                            </div>
                            <div>
                              <div style={{ color: '#888', marginBottom: 4 }}>技能：</div>
                              <div>
                                {(s.skills || '').split(',').filter(Boolean).map((sk: string, i: number) => (
                                  <Tag key={i}>{sk.trim()}</Tag>
                                ))}
                              </div>
                            </div>
                          </Card>
                        </Col>
                      ))}
                    </Row>
                  </div>
                )
              }
            ]}
          />
        </Card>
      )}

      <Modal
        title={editingTask ? '更新后期任务' : '新建任务'}
        open={taskModal}
        onCancel={() => setTaskModal(false)}
        footer={null}
        width={560}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleSubmitTask}>
          <Form.Item name="name" label="任务名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="type" label="任务类型" rules={[{ required: true }]}>
            <Select options={[
              { value: 'editor', label: '剪辑' },
              { value: 'colorist', label: '调色' },
              { value: 'vfx', label: '特效' },
              { value: 'sound', label: '音效' }
            ]} />
          </Form.Item>
          <Form.Item name="assignee_id" label="负责人">
            <Select options={staff.map(s => ({ value: s.id, label: `${s.name} (Lv.${s.skill_level})` }))} />
          </Form.Item>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="priority" label="优先级" initialValue="medium">
                <Select options={[
                  { value: 'high', label: '高' },
                  { value: 'medium', label: '中' },
                  { value: 'low', label: '低' }
                ]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="skill_required" label="技能要求" initialValue={1}>
                <Select options={[
                  { value: 1, label: 'Lv.1 入门' },
                  { value: 2, label: 'Lv.2 初级' },
                  { value: 3, label: 'Lv.3 中级' },
                  { value: 4, label: 'Lv.4 高级' },
                  { value: 5, label: 'Lv.5 专家' }
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="deadline" label="截止日期">
            <Input placeholder="YYYY-MM-DD" />
          </Form.Item>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="status" label="状态" initialValue="pending">
                <Select options={[
                  { value: 'pending', label: '待开始' },
                  { value: 'in_progress', label: '进行中' },
                  { value: 'review', label: '审核中' },
                  { value: 'completed', label: '已完成' }
                ]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="progress" label="进度(%)" initialValue={0}>
                <InputNumber style={{ width: '100%' }} min={0} max={100} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="description" label="任务描述">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setTaskModal(false)}>取消</Button>
              <Button type="primary" htmlType="submit">保存</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="添加后期人员"
        open={staffModal}
        onCancel={() => setStaffModal(false)}
        footer={null}
        width={500}
        destroyOnClose
      >
        <Form form={staffForm} layout="vertical" onFinish={handleCreateStaff}>
          <Form.Item name="name" label="姓名" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="position" label="职位" rules={[{ required: true }]}>
            <Select options={[
              { value: 'editor', label: '剪辑师' },
              { value: 'colorist', label: '调色师' },
              { value: 'vfx', label: '特效师' },
              { value: 'sound', label: '音效师' }
            ]} />
          </Form.Item>
          <Form.Item name="skill_level" label="技能等级" rules={[{ required: true }]} initialValue={3}>
            <Select options={[
              { value: 1, label: 'Lv.1 入门' },
              { value: 2, label: 'Lv.2 初级' },
              { value: 3, label: 'Lv.3 中级' },
              { value: 4, label: 'Lv.4 高级' },
              { value: 5, label: 'Lv.5 专家' }
            ]} />
          </Form.Item>
          <Form.Item name="skills" label="技能(逗号分隔)">
            <Input placeholder="例如：Premiere, DaVinci, After Effects" />
          </Form.Item>
          <Form.Item name="contact" label="联系方式">
            <Input />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setStaffModal(false)}>取消</Button>
              <Button type="primary" htmlType="submit">添加</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
