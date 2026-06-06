import { useState, useEffect } from 'react'
import { Table, Button, Select, Tag, Space, Modal, Form, Input, DatePicker, TimePicker, message, Popconfirm } from 'antd'
import { CalendarOutlined, CheckCircleOutlined, EditOutlined, ReloadOutlined } from '@ant-design/icons'
import { projectApi, planApi, approvalApi, sceneApi } from '../api'
import type { Project, ShootingPlan } from '../types'
import dayjs from 'dayjs'

export default function ShootingPlan() {
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState<string>('')
  const [plans, setPlans] = useState<ShootingPlan[]>([])
  const [editOpen, setEditOpen] = useState(false)
  const [editing, setEditing] = useState<ShootingPlan | null>(null)
  const [scenes, setScenes] = useState<any[]>([])
  const [form] = Form.useForm()

  useEffect(() => {
    projectApi.list().then(setProjects)
  }, [])

  useEffect(() => {
    if (selectedProject) {
      loadPlans()
      sceneApi.list(selectedProject).then(setScenes)
    }
  }, [selectedProject])

  const loadPlans = async () => {
    const data = await planApi.list(selectedProject)
    setPlans(data)
  }

  const handleGenerate = async () => {
    if (!selectedProject) {
      message.warning('请先选择项目')
      return
    }
    const result = await planApi.generate(selectedProject)
    if (result.length === 0) {
      message.warning('没有可生成计划的场景，请先在项目详情中分解剧本')
      return
    }
    message.success(`成功生成 ${result.length} 条拍摄计划`)
    loadPlans()
  }

  const handleApprove = async (id: string) => {
    await planApi.approve(id, '制片人')
    message.success('审批通过，已推送至剧组人员')
    loadPlans()
  }

  const handleAdjustmentRequest = async (plan: ShootingPlan) => {
    Modal.confirm({
      title: '申请调整拍摄计划',
      content: (
        <div>
          <p>场景：{plan.scene_name}</p>
          <p>原计划：{plan.plan_date} {plan.start_time}-{plan.end_time}</p>
          <Input.TextArea id="adjust-input" rows={4} placeholder="请说明调整原因和建议..." />
        </div>
      ),
      onOk: async () => {
        const input = document.getElementById('adjust-input') as any
        const reason = input?.value || ''
        await approvalApi.create({
          project_id: selectedProject,
          plan_id: plan.id,
          type: 'plan_adjustment',
          title: `调整申请：${plan.scene_name}`,
          content: reason,
          requester: '导演'
        })
        message.success('调整申请已提交，等待制片人审批')
        loadPlans()
      }
    })
  }

  const handleDirectorConfirm = async (plan: ShootingPlan) => {
    await planApi.update(plan.id, { ...plan, director_confirmed: 1 })
    message.success('导演已确认计划')
    loadPlans()
  }

  const openEdit = (plan: ShootingPlan) => {
    setEditing(plan)
    form.setFieldsValue({
      ...plan,
      plan_date: dayjs(plan.plan_date),
      start_time: dayjs(plan.start_time, 'HH:mm'),
      end_time: dayjs(plan.end_time, 'HH:mm')
    })
    setEditOpen(true)
  }

  const handleEditSubmit = async (values: any) => {
    await planApi.update(editing!.id, {
      ...editing,
      plan_date: values.plan_date.format('YYYY-MM-DD'),
      scene_id: values.scene_id,
      start_time: values.start_time.format('HH:mm'),
      end_time: values.end_time.format('HH:mm'),
      director_notes: values.director_notes
    })
    message.success('更新成功')
    setEditOpen(false)
    loadPlans()
  }

  const columns = [
    { title: '日期', dataIndex: 'plan_date', width: 120, sorter: (a: any, b: any) => a.plan_date.localeCompare(b.plan_date) },
    { title: '场次', dataIndex: 'scene_number', width: 80 },
    { title: '场景名称', dataIndex: 'scene_name' },
    { title: '场地', dataIndex: 'location_name', width: 140 },
    {
      title: '拍摄时间', width: 140,
      render: (_: any, r: ShootingPlan) => `${r.start_time} - ${r.end_time}`
    },
    { title: '转场(分)', dataIndex: 'transition_time', width: 80 },
    {
      title: '天气', dataIndex: 'weather_forecast', width: 80,
      render: (v: string) => {
        const colors: any = { '晴': 'green', '多云': 'blue', '阴': 'default', '小雨': 'cyan', '中雨': 'orange', '暴雨': 'red' }
        return <Tag color={colors[v]}>{v}</Tag>
      }
    },
    {
      title: '审批状态', dataIndex: 'approval_status', width: 100,
      render: (v: string) => {
        const map: any = { pending: <Tag color="orange">待审批</Tag>, approved: <Tag color="green">已通过</Tag>, rejected: <Tag color="red">已拒绝</Tag> }
        return map[v] || v
      }
    },
    {
      title: '导演确认', dataIndex: 'director_confirmed', width: 100,
      render: (v: number) => v ? <Tag color="green">已确认</Tag> : <Tag color="orange">待确认</Tag>
    },
    {
      title: '状态', dataIndex: 'status', width: 100,
      render: (v: string) => {
        const map: any = {
          draft: <Tag>草稿</Tag>,
          scheduled: <Tag color="blue">已排期</Tag>,
          approved: <Tag color="green">已发布</Tag>,
          preparing: <Tag color="orange">准备中</Tag>,
          shooting: <Tag color="cyan">拍摄中</Tag>,
          completed: <Tag color="purple">已完成</Tag>,
          delayed: <Tag color="red">暴雨推迟</Tag>
        }
        return map[v] || v
      }
    },
    {
      title: '操作', width: 280,
      render: (_: any, r: ShootingPlan) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(r)}>编辑</Button>
          {r.approval_status !== 'approved' && (
            <Button size="small" type="primary" icon={<CheckCircleOutlined />} onClick={() => handleApprove(r.id)}>
              审批通过
            </Button>
          )}
          {r.approval_status === 'approved' && !r.director_confirmed && (
            <>
              <Button size="small" onClick={() => handleDirectorConfirm(r)}>导演确认</Button>
              <Button size="small" danger onClick={() => handleAdjustmentRequest(r)}>申请调整</Button>
            </>
          )}
          {r.adjustment_request && <Tag color="orange">有调整申请</Tag>}
        </Space>
      )
    }
  ]

  return (
    <div>
      <div className="table-toolbar">
        <h2 style={{ margin: 0 }}>拍摄计划</h2>
        <div className="table-toolbar-actions">
          <Select
            style={{ width: 240 }}
            placeholder="选择项目"
            value={selectedProject || undefined}
            onChange={setSelectedProject}
            options={projects.map(p => ({ value: p.id, label: p.name }))}
          />
          <Button icon={<ReloadOutlined />} onClick={handleGenerate}>智能生成计划</Button>
        </div>
      </div>

      <div style={{ background: '#fff', padding: 16, borderRadius: 8 }}>
        {!selectedProject ? (
          <div className="empty-state">
            <div className="empty-icon"><CalendarOutlined /></div>
            <p>请先在上方选择项目查看拍摄计划</p>
          </div>
        ) : plans.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><CalendarOutlined /></div>
            <p>暂无拍摄计划</p>
            <Button type="primary" style={{ marginTop: 12 }} onClick={handleGenerate}>
              <ReloadOutlined /> 智能生成拍摄计划
            </Button>
          </div>
        ) : (
          <Table
            size="small"
            rowKey="id"
            dataSource={plans}
            columns={columns}
            pagination={{ pageSize: 15 }}
          />
        )}
      </div>

      <Modal
        title="编辑拍摄计划"
        open={editOpen}
        onCancel={() => setEditOpen(false)}
        footer={null}
        width={560}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleEditSubmit}>
          <Form.Item name="plan_date" label="拍摄日期" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="scene_id" label="场景" rules={[{ required: true }]}>
            <Select
              options={scenes.map(s => ({
                value: s.id,
                label: `${s.scene_number} - ${s.name}`
              }))}
            />
          </Form.Item>
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item name="start_time" label="开始时间" rules={[{ required: true }]} style={{ flex: 1 }}>
              <TimePicker format="HH:mm" style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="end_time" label="结束时间" rules={[{ required: true }]} style={{ flex: 1 }}>
              <TimePicker format="HH:mm" style={{ width: '100%' }} />
            </Form.Item>
          </div>
          <Form.Item name="director_notes" label="导演备注">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setEditOpen(false)}>取消</Button>
              <Button type="primary" htmlType="submit">保存</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
