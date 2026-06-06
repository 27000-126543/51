import { useState, useEffect } from 'react'
import { Table, Button, Tag, Space, Modal, Input, Select, message, Empty, Tabs, List, Badge, Descriptions, Card } from 'antd'
import { CheckCircleOutlined, CloseCircleOutlined, ExclamationCircleOutlined, FileTextOutlined } from '@ant-design/icons'
import { approvalApi, postApi } from '../api'
import type { Approval, PostTask } from '../types'

export default function Approvals() {
  const [approvals, setApprovals] = useState<Approval[]>([])
  const [escalatedTasks, setEscalatedTasks] = useState<PostTask[]>([])
  const [processModal, setProcessModal] = useState<{ open: boolean; record: Approval | null }>({ open: false, record: null })
  const [comment, setComment] = useState('')
  const [decision, setDecision] = useState('approved')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const [a, e] = await Promise.all([approvalApi.list(), postApi.escalated()])
    setApprovals(a)
    setEscalatedTasks(e)
  }

  const openProcess = (record: Approval) => {
    setProcessModal({ open: true, record })
    setComment('')
    setDecision('approved')
  }

  const handleProcess = async () => {
    if (!processModal.record) return
    await approvalApi.process(processModal.record.id, decision, comment, '制片人')
    message.success(decision === 'approved' ? '已通过' : '已拒绝')
    setProcessModal({ open: false, record: null })
    loadData()
  }

  const pendingCount = approvals.filter(a => a.status === 'pending').length

  const approvalColumns = [
    { title: '类型', dataIndex: 'type', width: 120,
      render: (v: string) => {
        const map: any = { plan_adjustment: <Tag color="blue">拍摄计划调整</Tag>, budget: <Tag color="orange">预算申请</Tag>, other: <Tag>其他</Tag> }
        return map[v] || v
      }
    },
    { title: '标题', dataIndex: 'title' },
    { title: '所属项目', dataIndex: 'project_name', width: 160 },
    { title: '申请人', dataIndex: 'requester', width: 100 },
    { title: '申请时间', dataIndex: 'created_at', width: 160 },
    {
      title: '状态', dataIndex: 'status', width: 100,
      render: (v: string) => {
        const map: any = { pending: <Tag color="orange">待审批</Tag>, approved: <Tag color="green">已通过</Tag>, rejected: <Tag color="red">已拒绝</Tag> }
        return map[v] || v
      }
    },
    {
      title: '操作', width: 160,
      render: (_: any, r: Approval) => r.status === 'pending' ? (
        <Space>
          <Button size="small" type="primary" icon={<CheckCircleOutlined />} onClick={() => openProcess(r)}>审批</Button>
        </Space>
      ) : (
        <Space>
          <Button size="small" onClick={() => Modal.info({
            title: r.title,
            content: (
              <Descriptions column={1} size="small">
                <Descriptions.Item label="类型">{r.type}</Descriptions.Item>
                <Descriptions.Item label="申请内容">{r.content}</Descriptions.Item>
                <Descriptions.Item label="申请人">{r.requester}</Descriptions.Item>
                <Descriptions.Item label="审批人">{r.approver || '-'}</Descriptions.Item>
                <Descriptions.Item label="审批意见">{r.comment || '-'}</Descriptions.Item>
              </Descriptions>
            )
          })}>查看</Button>
        </Space>
      )
    }
  ]

  return (
    <div>
      <div className="table-toolbar">
        <h2 style={{ margin: 0 }}>
          审批中心
          <Badge count={pendingCount} style={{ marginLeft: 12 }} />
        </h2>
      </div>

      <Card size="small">
        <Tabs
          items={[
            {
              key: 'approvals',
              label: <span><FileTextOutlined /> 审批事项 ({pendingCount} 待处理)</span>,
              children: approvals.length === 0 ? (
                <Empty description="暂无审批事项" />
              ) : (
                <Table
                  size="small"
                  rowKey="id"
                  dataSource={approvals}
                  columns={approvalColumns}
                  pagination={{ pageSize: 10 }}
                />
              )
            },
            {
              key: 'escalated',
              label: <span><ExclamationCircleOutlined /> 超期升级通知 ({escalatedTasks.length})</span>,
              children: escalatedTasks.length === 0 ? (
                <Empty description="暂无超期升级任务，运行良好" image={Empty.PRESENTED_IMAGE_SIMPLE} />
              ) : (
                <List
                  dataSource={escalatedTasks}
                  renderItem={(task: PostTask) => (
                    <List.Item
                      style={{
                        padding: 16,
                        borderLeft: `4px solid ${task.escalation_level >= 3 ? '#ff4d4f' : task.escalation_level >= 2 ? '#fa8c16' : '#faad14'}`,
                        background: '#fff1f0',
                        marginBottom: 8,
                        borderRadius: 6
                      }}
                      extra={
                        <Space>
                          <Tag color="red">升级等级 Lv.{task.escalation_level}</Tag>
                          <Tag color="orange">截止：{task.deadline}</Tag>
                        </Space>
                      }
                    >
                      <List.Item.Meta
                        avatar={<ExclamationCircleOutlined style={{ fontSize: 32, color: '#ff4d4f' }} />}
                        title={
                          <div>
                            <strong>{task.name}</strong>
                            <Tag style={{ marginLeft: 8 }}>{task.project_name}</Tag>
                          </div>
                        }
                        description={
                          <div>
                            <div>负责人：{task.assignee_name} | 类型：{task.type} | 进度：{task.progress}%</div>
                            <div style={{ color: '#ff4d4f', marginTop: 4 }}>
                              ⚠ {task.escalation_message || '任务已超期，请项目经理立即处理'}
                            </div>
                          </div>
                        }
                      />
                    </List.Item>
                  )}
                />
              )
            }
          ]}
        />
      </Card>

      <Modal
        title="审批"
        open={processModal.open}
        onCancel={() => setProcessModal({ open: false, record: null })}
        onOk={handleProcess}
        okText="确认"
      >
        {processModal.record && (
          <div>
            <Descriptions column={1} size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="标题">{processModal.record.title}</Descriptions.Item>
              <Descriptions.Item label="类型">{processModal.record.type}</Descriptions.Item>
              <Descriptions.Item label="申请人">{processModal.record.requester}</Descriptions.Item>
              <Descriptions.Item label="申请内容">{processModal.record.content}</Descriptions.Item>
            </Descriptions>
            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', marginBottom: 6 }}>审批决定：</label>
              <Select
                value={decision}
                onChange={setDecision}
                style={{ width: 200 }}
                options={[
                  { value: 'approved', label: '✅ 通过' },
                  { value: 'rejected', label: '❌ 拒绝' }
                ]}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6 }}>审批意见：</label>
              <Input.TextArea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="请输入审批意见..."
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
