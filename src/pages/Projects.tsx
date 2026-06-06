import { useState, useEffect } from 'react'
import { Table, Button, Modal, Form, Input, InputNumber, DatePicker, Select, Tag, Space, Popconfirm, message } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons'
import { projectApi } from '../api'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import type { Project } from '../types'

const { RangePicker } = DatePicker
const { TextArea } = Input

export default function Projects() {
  const navigate = useNavigate()
  const [projects, setProjects] = useState<Project[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Project | null>(null)
  const [form] = Form.useForm()

  useEffect(() => {
    loadProjects()
  }, [])

  const loadProjects = async () => {
    const data = await projectApi.list()
    setProjects(data)
  }

  const openCreate = () => {
    setEditing(null)
    form.resetFields()
    setModalOpen(true)
  }

  const openEdit = (record: Project) => {
    setEditing(record)
    form.setFieldsValue({
      ...record,
      dateRange: record.start_date && record.end_date ? [dayjs(record.start_date), dayjs(record.end_date)] : null
    })
    setModalOpen(true)
  }

  const handleSubmit = async (values: any) => {
    try {
      const data = {
        name: values.name,
        type: values.type,
        budget: values.budget,
        start_date: values.dateRange?.[0]?.format('YYYY-MM-DD'),
        end_date: values.dateRange?.[1]?.format('YYYY-MM-DD'),
        shooting_cycle: values.shooting_cycle,
        description: values.description,
        status: values.status || 'planning'
      }

      if (editing) {
        await projectApi.update(editing.id, data)
        message.success('更新成功')
      } else {
        await projectApi.create(data)
        message.success('创建成功')
      }

      setModalOpen(false)
      loadProjects()
    } catch (err: any) {
      message.error(err.message || '操作失败')
    }
  }

  const handleDelete = async (id: string) => {
    await projectApi.remove(id)
    message.success('删除成功')
    loadProjects()
  }

  const columns = [
    { title: '项目名称', dataIndex: 'name', render: (t: string, r: any) => <a onClick={() => navigate(`/projects/${r.id}`)}>{t}</a> },
    { title: '类型', dataIndex: 'type', width: 120 },
    { title: '预算金额', dataIndex: 'budget', width: 140, render: (v: number) => `¥${(v || 0).toLocaleString()}` },
    { title: '预计拍摄周期', dataIndex: 'shooting_cycle', width: 120, render: (v: number) => `${v || 0}天` },
    { title: '开始日期', dataIndex: 'start_date', width: 120 },
    { title: '结束日期', dataIndex: 'end_date', width: 120 },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (v: string) => {
        const map: any = {
          planning: { color: 'blue', text: '策划中' },
          shooting: { color: 'green', text: '拍摄中' },
          post: { color: 'orange', text: '后期中' },
          completed: { color: 'default', text: '已完成' }
        }
        return <Tag color={map[v]?.color}>{map[v]?.text || v}</Tag>
      }
    },
    {
      title: '操作',
      width: 180,
      render: (_: any, record: Project) => (
        <Space>
          <Button size="small" icon={<EyeOutlined />} onClick={() => navigate(`/projects/${record.id}`)}>详情</Button>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(record)}>编辑</Button>
          <Popconfirm title="确定删除？" onConfirm={() => handleDelete(record.id)}>
            <Button size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <div>
      <div className="table-toolbar">
        <h2 style={{ margin: 0 }}>项目管理</h2>
        <div className="table-toolbar-actions">
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>新建项目</Button>
        </div>
      </div>

      <div style={{ background: '#fff', padding: 16, borderRadius: 8 }}>
        <Table
          rowKey="id"
          dataSource={projects}
          columns={columns}
          pagination={{ pageSize: 10 }}
        />
      </div>

      <Modal
        title={editing ? '编辑项目' : '新建项目'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        width={600}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="项目名称" rules={[{ required: true, message: '请输入项目名称' }]}>
            <Input placeholder="请输入项目名称" />
          </Form.Item>
          <Form.Item name="type" label="项目类型" rules={[{ required: true }]}>
            <Select
              options={[
                { value: '电影', label: '电影' },
                { value: '电视剧', label: '电视剧' },
                { value: '网剧', label: '网剧' },
                { value: '纪录片', label: '纪录片' },
                { value: '广告', label: '广告' },
                { value: 'MV', label: 'MV' }
              ]}
            />
          </Form.Item>
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item name="budget" label="预算金额(元)" rules={[{ required: true }]} style={{ flex: 1 }}>
              <InputNumber style={{ width: '100%' }} min={0} placeholder="请输入预算" />
            </Form.Item>
            <Form.Item name="shooting_cycle" label="拍摄周期(天)" rules={[{ required: true }]} style={{ flex: 1 }}>
              <InputNumber style={{ width: '100%' }} min={1} placeholder="请输入天数" />
            </Form.Item>
          </div>
          <Form.Item name="dateRange" label="拍摄起止日期" rules={[{ required: true }]}>
            <RangePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="status" label="项目状态" initialValue="planning">
            <Select
              options={[
                { value: 'planning', label: '策划中' },
                { value: 'shooting', label: '拍摄中' },
                { value: 'post', label: '后期中' },
                { value: 'completed', label: '已完成' }
              ]}
            />
          </Form.Item>
          <Form.Item name="description" label="项目描述">
            <TextArea rows={4} placeholder="请输入项目描述" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setModalOpen(false)}>取消</Button>
              <Button type="primary" htmlType="submit">提交</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
