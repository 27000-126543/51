import { useState, useEffect } from 'react'
import { Tabs, Table, Button, Modal, Form, Input, InputNumber, Select, Tag, Space, Popconfirm, message, Card } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, TeamOutlined, VideoCameraOutlined, EnvironmentOutlined, InboxOutlined } from '@ant-design/icons'
import { actorApi, propApi, deviceApi, locationApi } from '../api'
import type { Actor, Prop, Device, Location } from '../types'

export default function Resources() {
  const [actors, setActors] = useState<Actor[]>([])
  const [props, setProps] = useState<Prop[]>([])
  const [devices, setDevices] = useState<Device[]>([])
  const [locations, setLocations] = useState<Location[]>([])

  const [modalType, setModalType] = useState<string | null>(null)
  const [editing, setEditing] = useState<any>(null)
  const [form] = Form.useForm()

  useEffect(() => {
    loadAll()
  }, [])

  const loadAll = async () => {
    const [a, p, d, l] = await Promise.all([
      actorApi.list(), propApi.list(), deviceApi.list(), locationApi.list()
    ])
    setActors(a)
    setProps(p)
    setDevices(d)
    setLocations(l)
  }

  const openModal = (type: string, record?: any) => {
    setModalType(type)
    setEditing(record || null)
    form.setFieldsValue(record || {})
  }

  const handleSubmit = async (values: any) => {
    try {
      const type = modalType as string
      if (type === 'actor') {
        if (editing) {
          await actorApi.updateSchedule(editing.id, values.schedule || {})
        } else {
          await actorApi.create(values)
        }
      } else if (type === 'prop') {
        if (editing) {
          await propApi.update(editing.id, values)
        } else {
          await propApi.create(values)
        }
      } else if (type === 'device') {
        if (editing) {
          await deviceApi.update(editing.id, values)
        } else {
          await deviceApi.create(values)
        }
      } else if (type === 'location') {
        if (editing) {
          await locationApi.update(editing.id, values)
        } else {
          await locationApi.create(values)
        }
      }
      message.success('操作成功')
      setModalType(null)
      loadAll()
    } catch (err: any) {
      message.error(err.message || '操作失败')
    }
  }

  const actorColumns = [
    { title: '演员姓名', dataIndex: 'name' },
    {
      title: '类型', dataIndex: 'role_type', width: 100,
      render: (v: string) => {
        const map: any = { lead: <Tag color="red">主演</Tag>, supporting: <Tag color="blue">配角</Tag>, extra: <Tag>群演</Tag> }
        return map[v] || v
      }
    },
    { title: '日薪(元)', dataIndex: 'daily_rate', width: 100 },
    { title: '联系方式', dataIndex: 'contact', width: 150 },
    {
      title: '操作', width: 140,
      render: (_: any, r: Actor) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openModal('actor', r)}>编辑</Button>
        </Space>
      )
    }
  ]

  const propColumns = [
    { title: '道具名称', dataIndex: 'name' },
    { title: '分类', dataIndex: 'category', width: 120 },
    { title: '总数量', dataIndex: 'quantity', width: 80 },
    {
      title: '可用数量', width: 100,
      render: (_: any, r: Prop) => {
        const percent = r.quantity > 0 ? Math.round((r.available / r.quantity) * 100) : 0
        return (
          <span>
            {r.available} / {r.quantity}
            <Tag color={percent > 50 ? 'green' : percent > 0 ? 'orange' : 'red'} style={{ marginLeft: 8 }}>
              {percent}%
            </Tag>
          </span>
        )
      }
    },
    {
      title: '状态', dataIndex: 'status', width: 100,
      render: (v: string) => {
        const map: any = { available: <Tag color="green">可用</Tag>, in_use: <Tag color="orange">使用中</Tag>, maintenance: <Tag color="red">维护中</Tag> }
        return map[v] || v
      }
    },
    { title: '存放位置', dataIndex: 'location', width: 150 },
    {
      title: '操作', width: 140,
      render: (_: any, r: Prop) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openModal('prop', r)}>编辑</Button>
        </Space>
      )
    }
  ]

  const deviceColumns = [
    { title: '设备名称', dataIndex: 'name' },
    { title: '分类', dataIndex: 'category', width: 100,
      render: (v: string) => {
        const map: any = { camera: '摄影机', lighting: '灯光', audio: '录音', gimbal: '稳定器', other: '其他' }
        return map[v] || v
      }
    },
    { title: '型号', dataIndex: 'model', width: 150 },
    {
      title: '状态', dataIndex: 'status', width: 100,
      render: (v: string) => {
        const map: any = { available: <Tag color="green">可用</Tag>, in_use: <Tag color="orange">使用中</Tag>, maintenance: <Tag color="red">维护中</Tag> }
        return map[v] || v
      }
    },
    { title: '时租(元/小时)', dataIndex: 'hourly_rate', width: 120 },
    {
      title: '操作', width: 140,
      render: (_: any, r: Device) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openModal('device', r)}>编辑</Button>
        </Space>
      )
    }
  ]

  const locationColumns = [
    { title: '场地名称', dataIndex: 'name' },
    { title: '地址', dataIndex: 'address' },
    {
      title: '租赁状态', dataIndex: 'rental_status', width: 120,
      render: (v: string) => {
        const map: any = { available: <Tag color="green">可租</Tag>, rented: <Tag color="orange">已租</Tag>, maintenance: <Tag color="red">维护中</Tag> }
        return map[v] || v
      }
    },
    { title: '时租费用(元)', dataIndex: 'hourly_cost', width: 120 },
    {
      title: '操作', width: 140,
      render: (_: any, r: Location) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openModal('location', r)}>编辑</Button>
        </Space>
      )
    }
  ]

  const modalTitle: any = {
    actor: editing ? '编辑演员' : '新增演员',
    prop: editing ? '编辑道具' : '新增道具',
    device: editing ? '编辑设备' : '新增设备',
    location: editing ? '编辑场地' : '新增场地'
  }

  return (
    <div>
      <div className="table-toolbar">
        <h2 style={{ margin: 0 }}>资源管理</h2>
      </div>

      <Card size="small">
        <Tabs
          items={[
            {
              key: 'actors',
              label: <span><TeamOutlined /> 演员 ({actors.length})</span>,
              children: (
                <div>
                  <div className="table-toolbar">
                    <div />
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal('actor')}>新增演员</Button>
                  </div>
                  <Table size="small" rowKey="id" dataSource={actors} columns={actorColumns} />
                </div>
              )
            },
            {
              key: 'props',
              label: <span><InboxOutlined /> 道具 ({props.length})</span>,
              children: (
                <div>
                  <div className="table-toolbar">
                    <div />
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal('prop')}>新增道具</Button>
                  </div>
                  <Table size="small" rowKey="id" dataSource={props} columns={propColumns} />
                </div>
              )
            },
            {
              key: 'devices',
              label: <span><VideoCameraOutlined /> 设备 ({devices.length})</span>,
              children: (
                <div>
                  <div className="table-toolbar">
                    <div />
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal('device')}>新增设备</Button>
                  </div>
                  <Table size="small" rowKey="id" dataSource={devices} columns={deviceColumns} />
                </div>
              )
            },
            {
              key: 'locations',
              label: <span><EnvironmentOutlined /> 场地 ({locations.length})</span>,
              children: (
                <div>
                  <div className="table-toolbar">
                    <div />
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal('location')}>新增场地</Button>
                  </div>
                  <Table size="small" rowKey="id" dataSource={locations} columns={locationColumns} />
                </div>
              )
            }
          ]}
        />
      </Card>

      <Modal
        title={modalTitle[modalType as string]}
        open={!!modalType}
        onCancel={() => setModalType(null)}
        footer={null}
        width={500}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          {modalType === 'actor' && (
            <>
              <Form.Item name="name" label="演员姓名" rules={[{ required: true }]}><Input /></Form.Item>
              <Form.Item name="role_type" label="类型" rules={[{ required: true }]} initialValue="supporting">
                <Select options={[
                  { value: 'lead', label: '主演' },
                  { value: 'supporting', label: '配角' },
                  { value: 'extra', label: '群演' }
                ]} />
              </Form.Item>
              <Form.Item name="daily_rate" label="日薪(元)"><InputNumber style={{ width: '100%' }} /></Form.Item>
              <Form.Item name="contact" label="联系方式"><Input /></Form.Item>
            </>
          )}
          {modalType === 'prop' && (
            <>
              <Form.Item name="name" label="道具名称" rules={[{ required: true }]}><Input /></Form.Item>
              <Form.Item name="category" label="分类"><Input /></Form.Item>
              <Form.Item name="quantity" label="总数量" rules={[{ required: true }]}><InputNumber style={{ width: '100%' }} min={0} /></Form.Item>
              <Form.Item name="available" label="可用数量" rules={[{ required: true }]}><InputNumber style={{ width: '100%' }} min={0} /></Form.Item>
              <Form.Item name="status" label="状态" initialValue="available">
                <Select options={[
                  { value: 'available', label: '可用' },
                  { value: 'in_use', label: '使用中' },
                  { value: 'maintenance', label: '维护中' }
                ]} />
              </Form.Item>
              <Form.Item name="location" label="存放位置"><Input /></Form.Item>
            </>
          )}
          {modalType === 'device' && (
            <>
              <Form.Item name="name" label="设备名称" rules={[{ required: true }]}><Input /></Form.Item>
              <Form.Item name="category" label="分类" rules={[{ required: true }]}>
                <Select options={[
                  { value: 'camera', label: '摄影机' },
                  { value: 'lighting', label: '灯光' },
                  { value: 'audio', label: '录音' },
                  { value: 'gimbal', label: '稳定器' },
                  { value: 'other', label: '其他' }
                ]} />
              </Form.Item>
              <Form.Item name="model" label="型号"><Input /></Form.Item>
              <Form.Item name="status" label="状态" initialValue="available">
                <Select options={[
                  { value: 'available', label: '可用' },
                  { value: 'in_use', label: '使用中' },
                  { value: 'maintenance', label: '维护中' }
                ]} />
              </Form.Item>
              <Form.Item name="hourly_rate" label="时租(元/小时)"><InputNumber style={{ width: '100%' }} min={0} /></Form.Item>
            </>
          )}
          {modalType === 'location' && (
            <>
              <Form.Item name="name" label="场地名称" rules={[{ required: true }]}><Input /></Form.Item>
              <Form.Item name="address" label="地址"><Input /></Form.Item>
              <Form.Item name="rental_status" label="租赁状态" initialValue="available">
                <Select options={[
                  { value: 'available', label: '可租' },
                  { value: 'rented', label: '已租' },
                  { value: 'maintenance', label: '维护中' }
                ]} />
              </Form.Item>
              <Form.Item name="hourly_cost" label="时租费用(元)"><InputNumber style={{ width: '100%' }} min={0} /></Form.Item>
            </>
          )}
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setModalType(null)}>取消</Button>
              <Button type="primary" htmlType="submit">提交</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
