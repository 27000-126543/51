import { useState, useEffect } from 'react'
import { Tabs, Table, Button, Select, Tag, Space, Modal, Form, Input, InputNumber, Upload, message, List, Progress, Empty, Card, Row, Col } from 'antd'
import {
  UploadOutlined, CheckCircleOutlined, WarningOutlined,
  SaveOutlined, FileTextOutlined, CloudOutlined as CloudServerIcon
} from '@ant-design/icons'
import { projectApi, materialApi } from '../api'
import type { Project, Material } from '../types'

export default function Materials() {
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState<string>('')
  const [materials, setMaterials] = useState<Material[]>([])
  const [backupReminders, setBackupReminders] = useState<Material[]>([])
  const [uploadModal, setUploadModal] = useState(false)
  const [form] = Form.useForm()

  useEffect(() => {
    projectApi.list().then(setProjects)
  }, [])

  useEffect(() => {
    if (selectedProject) {
      loadMaterials()
    }
  }, [selectedProject])

  const loadMaterials = async () => {
    const [m, r] = await Promise.all([
      materialApi.list(selectedProject),
      materialApi.reminders(selectedProject)
    ])
    setMaterials(m)
    setBackupReminders(r)
  }

  const handleUpload = async (values: any) => {
    await materialApi.upload({ ...values, project_id: selectedProject })
    message.success('素材上传成功')
    setUploadModal(false)
    form.resetFields()
    loadMaterials()
  }

  const handleVerify = async (id: string) => {
    const result = await materialApi.verify(id)
    if (result.verified) {
      message.success(`完整性校验通过，校验码：${result.checksum}`)
    } else {
      message.error('完整性校验失败')
    }
    loadMaterials()
  }

  const handleMarkBackup = async (id: string) => {
    await materialApi.markBackup(id)
    message.success('已标记为已备份')
    loadMaterials()
  }

  const verifiedCount = materials.filter(m => m.integrity_verified).length
  const backedCount = materials.filter(m => m.backed_up).length

  const materialColumns = [
    { title: '文件名', dataIndex: 'file_name' },
    { title: '场次', dataIndex: 'scene_number', width: 80 },
    { title: '镜头号', dataIndex: 'shot_number', width: 100 },
    { title: '时长(秒)', dataIndex: 'duration', width: 80, render: (v: number) => v || '-' },
    { title: '大小(MB)', dataIndex: 'file_size', width: 100, render: (v: number) => v?.toFixed(1) || '-' },
    { title: '校验码', dataIndex: 'checksum', width: 140, render: (v: string) => <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{v}</span> },
    {
      title: '完整性', dataIndex: 'integrity_verified', width: 100,
      render: (v: number, r: Material) => v ? (
        <Tag color="green"><CheckCircleOutlined /> 已校验</Tag>
      ) : (
        <Tag color="orange"><WarningOutlined /> 待校验</Tag>
      )
    },
    {
      title: '备份状态', dataIndex: 'backed_up', width: 100,
      render: (v: number) => v ? (
        <Tag color="green"><SaveOutlined /> 已备份</Tag>
      ) : (
        <Tag color="red"><WarningOutlined /> 未备份</Tag>
      )
    },
    { title: '上传者', dataIndex: 'uploaded_by', width: 100 },
    { title: '上传时间', dataIndex: 'uploaded_at', width: 160 },
    {
      title: '操作', width: 200,
      render: (_: any, r: Material) => (
        <Space>
          {!r.integrity_verified && (
            <Button size="small" type="primary" onClick={() => handleVerify(r.id)}>
              <FileTextOutlined /> 校验完整性
            </Button>
          )}
          {!r.backed_up && (
            <Button size="small" onClick={() => handleMarkBackup(r.id)}>
              <SaveOutlined /> 标记已备份
            </Button>
          )}
        </Space>
      )
    }
  ]

  return (
    <div>
      <div className="table-toolbar">
        <h2 style={{ margin: 0 }}>DIT 素材管理</h2>
        <div className="table-toolbar-actions">
          <Select
            style={{ width: 240 }}
            placeholder="选择项目"
            value={selectedProject || undefined}
            onChange={setSelectedProject}
            options={projects.map(p => ({ value: p.id, label: p.name }))}
          />
          <Button type="primary" icon={<UploadOutlined />} onClick={() => setUploadModal(true)} disabled={!selectedProject}>
            上传素材
          </Button>
        </div>
      </div>

      {!selectedProject ? (
        <div className="empty-state">
          <div className="empty-icon"><CloudServerIcon /></div>
          <p>请选择项目管理素材</p>
        </div>
      ) : (
        <Card size="small">
          <Tabs
            items={[
              {
                key: 'materials',
                label: <span><FileTextOutlined /> 素材列表 ({materials.length})</span>,
                children: (
                  <div>
                    {materials.length > 0 && (
                      <Row gutter={16} style={{ marginBottom: 16 }}>
                        <Col span={8}>
                          <div className="stat-card">
                            <div className="stat-label">素材总数</div>
                            <div className="stat-value">{materials.length}</div>
                            <Progress percent={100} showInfo={false} size="small" />
                          </div>
                        </Col>
                        <Col span={8}>
                          <div className="stat-card">
                            <div className="stat-label">完整性校验</div>
                            <div className="stat-value">{verifiedCount} / {materials.length}</div>
                            <Progress percent={materials.length > 0 ? Math.round(verifiedCount / materials.length * 100) : 0} showInfo={false} size="small" status="success" />
                          </div>
                        </Col>
                        <Col span={8}>
                          <div className="stat-card">
                            <div className="stat-label">已备份</div>
                            <div className="stat-value">{backedCount} / {materials.length}</div>
                            <Progress percent={materials.length > 0 ? Math.round(backedCount / materials.length * 100) : 0} showInfo={false} size="small" />
                          </div>
                        </Col>
                      </Row>
                    )}
                    {materials.length === 0 ? (
                      <Empty description="暂无素材，点击右上角上传" />
                    ) : (
                      <Table
                        size="small"
                        rowKey="id"
                        dataSource={materials}
                        columns={materialColumns}
                        pagination={{ pageSize: 10 }}
                      />
                    )}
                  </div>
                )
              },
              {
                key: 'reminders',
                label: (
                  <span>
                    <WarningOutlined /> 备份提醒
                    {backupReminders.length > 0 && <Tag color="red" style={{ marginLeft: 8 }}>{backupReminders.length}</Tag>}
                  </span>
                ),
                children: backupReminders.length === 0 ? (
                  <Empty description="所有素材已备份并校验，数据安全" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                ) : (
                  <List
                    dataSource={backupReminders}
                    renderItem={(m: Material) => (
                      <div className="backup-alert">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <strong>{m.file_name}</strong>
                            <Tag style={{ marginLeft: 8 }}>{m.shot_number}</Tag>
                            {!m.integrity_verified && <Tag color="orange">需完整性校验</Tag>}
                            {!m.backed_up && <Tag color="red">需备份</Tag>}
                          </div>
                          <Space>
                            {!m.integrity_verified && (
                              <Button size="small" type="primary" onClick={() => handleVerify(m.id)}>
                                校验完整性
                              </Button>
                            )}
                            {!m.backed_up && (
                              <Button size="small" onClick={() => handleMarkBackup(m.id)}>
                                <SaveOutlined /> 标记已备份
                              </Button>
                            )}
                          </Space>
                        </div>
                        <div style={{ marginTop: 4, fontSize: 12, color: '#888' }}>
                          上传时间：{m.uploaded_at} | 大小：{m.file_size?.toFixed(1)} MB
                        </div>
                      </div>
                    )}
                  />
                )
              }
            ]}
          />
        </Card>
      )}

      <Modal
        title="上传素材"
        open={uploadModal}
        onCancel={() => setUploadModal(false)}
        footer={null}
        width={560}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleUpload}>
          <Form.Item label="选择文件">
            <Upload.Dragger
              multiple
              beforeUpload={() => false}
              onChange={(info) => {
                if (info.fileList.length > 0) {
                  const f = info.fileList[0].originFileObj as any
                  form.setFieldsValue({
                    file_name: f?.name || info.file.name,
                    file_size: f ? (f.size / 1024 / 1024).toFixed(2) : 0
                  })
                }
              }}
            >
              <p className="ant-upload-drag-icon">
                <UploadOutlined />
              </p>
              <p className="ant-upload-text">点击或拖拽视频文件到此区域上传</p>
            </Upload.Dragger>
          </Form.Item>
          <Form.Item name="file_name" label="文件名" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="shot_number" label="镜头号">
                <Input placeholder="例如：A001C001" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="duration" label="时长(秒)">
                <InputNumber style={{ width: '100%' }} min={0} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="uploaded_by" label="上传人(DIT)" initialValue="DIT">
            <Input />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setUploadModal(false)}>取消</Button>
              <Button type="primary" htmlType="submit">上传</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
