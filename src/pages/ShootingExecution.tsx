import { useState, useEffect } from 'react'
import { Card, Row, Col, Select, Tag, Button, List, Progress, Space, Modal, InputNumber, message, Empty, Timeline } from 'antd'
import {
  PlayCircleOutlined, PauseOutlined, CheckCircleOutlined,
  CloudOutlined, ThunderboltOutlined, ClockCircleOutlined
} from '@ant-design/icons'
import { projectApi, planApi, shootingApi, sceneApi } from '../api'
import type { Project, ShootingPlan } from '../types'
import dayjs from 'dayjs'

export default function ShootingExecution() {
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState<string>('')
  const [plans, setPlans] = useState<ShootingPlan[]>([])
  const [warnings, setWarnings] = useState<any[]>([])
  const [activePlan, setActivePlan] = useState<ShootingPlan | null>(null)
  const [actualDuration, setActualDuration] = useState(0)
  const [timelineData, setTimelineData] = useState<any[]>([])

  useEffect(() => {
    projectApi.list().then(setProjects)
  }, [])

  useEffect(() => {
    if (selectedProject) {
      loadData()
    }
  }, [selectedProject])

  const loadData = async () => {
    const [pl, wn] = await Promise.all([
      planApi.list(selectedProject),
      shootingApi.warnings(selectedProject)
    ])
    const today = dayjs().format('YYYY-MM-DD')
    const todayPlans = pl.filter((p: any) => p.plan_date === today)
    setPlans(todayPlans)
    setWarnings(wn)

    setTimelineData(todayPlans.map((p: any) => ({
      color: p.status === 'completed' ? 'green' : p.status === 'shooting' ? 'blue' : p.status === 'delayed' ? 'red' : 'gray',
      children: (
        <div>
          <strong>{p.start_time} - {p.end_time}</strong>
          <div>{p.scene_name} <Tag>{p.status}</Tag></div>
          {p.weather_forecast && <div style={{ color: '#888' }}>天气：{p.weather_forecast}</div>}
        </div>
      )
    })))
  }

  const updateStatus = async (plan: ShootingPlan, status: string, extraData?: any) => {
    await shootingApi.updateStatus(plan.id, plan.scene_id, status, extraData)
    message.success(`状态已更新为：${statusText(status)}`)
    loadData()
    if (status === 'shooting') {
      setActivePlan(plan)
    } else {
      setActivePlan(null)
    }
  }

  const statusText = (s: string) => {
    const map: any = { preparing: '准备中', shooting: '拍摄中', completed: '已完成', delayed: '暴雨推迟' }
    return map[s] || s
  }

  const showCompleteModal = (plan: ShootingPlan) => {
    const [sh, sm] = plan.start_time.split(':').map(Number)
    const [eh, em] = plan.end_time.split(':').map(Number)
    const planned = (eh * 60 + em) - (sh * 60 + sm)
    setActualDuration(planned)

    Modal.confirm({
      title: '完成拍摄',
      content: (
        <div>
          <p>场景：{plan.scene_name}</p>
          <p>计划时长：{planned} 分钟</p>
          <div style={{ marginTop: 12 }}>
            <label>实际拍摄时长(分钟)：</label>
            <InputNumber
              min={1}
              defaultValue={planned}
              onChange={(v) => setActualDuration(v as number)}
              style={{ width: 200, marginLeft: 8 }}
            />
          </div>
        </div>
      ),
      onOk: async () => {
        await updateStatus(plan, 'completed', { actualDuration })
        if (actualDuration > planned) {
          message.warning(`拍摄超时 ${actualDuration - planned} 分钟，已记录设备超时预警`)
        }
      }
    })
  }

  return (
    <div>
      <div className="table-toolbar">
        <h2 style={{ margin: 0 }}>拍摄执行控制台</h2>
        <Select
          style={{ width: 240 }}
          placeholder="选择项目"
          value={selectedProject || undefined}
          onChange={setSelectedProject}
          options={projects.map(p => ({ value: p.id, label: p.name }))}
        />
      </div>

      {!selectedProject ? (
        <div className="empty-state">
          <div className="empty-icon"><PlayCircleOutlined /></div>
          <p>请选择项目查看今日拍摄任务</p>
        </div>
      ) : (
        <Row gutter={16}>
          <Col span={16}>
            <Card
              title={
                <span>
                  <ClockCircleOutlined /> 今日拍摄任务（{dayjs().format('YYYY年MM月DD日 dddd')}）
                  <Tag style={{ marginLeft: 12 }}>共 {plans.length} 场</Tag>
                </span>
              }
              size="small"
            >
              {plans.length === 0 ? (
                <Empty description="今日无拍摄任务" />
              ) : (
                <List
                  dataSource={plans}
                  renderItem={(plan: ShootingPlan) => (
                    <List.Item
                      style={{
                        padding: '16px',
                        marginBottom: 8,
                        background: plan.status === 'shooting' ? '#e6f4ff' : '#fff',
                        border: plan.status === 'shooting' ? '1px solid #1677ff' : '1px solid #f0f0f0',
                        borderRadius: 8
                      }}
                      extra={
                        <Space direction="vertical" align="end">
                          <Space>
                            {plan.status !== 'preparing' && plan.status !== 'shooting' && plan.status !== 'completed' && (
                              <Button icon={<ClockCircleOutlined />} onClick={() => updateStatus(plan, 'preparing')}>
                                开始准备
                              </Button>
                            )}
                            {plan.status === 'preparing' && (
                              <Button type="primary" icon={<PlayCircleOutlined />} onClick={() => updateStatus(plan, 'shooting')}>
                                开始拍摄
                              </Button>
                            )}
                            {plan.status === 'shooting' && (
                              <Button type="primary" icon={<CheckCircleOutlined />} onClick={() => showCompleteModal(plan)}>
                                完成拍摄
                              </Button>
                            )}
                            {plan.weather_forecast === '暴雨' && plan.status !== 'delayed' && plan.status !== 'completed' && (
                              <Button danger icon={<CloudOutlined />} onClick={() => updateStatus(plan, 'delayed')}>
                                暴雨推迟
                              </Button>
                            )}
                          </Space>
                        </Space>
                      }
                    >
                      <List.Item.Meta
                        avatar={
                          <div style={{
                            width: 48, height: 48, borderRadius: 8,
                            background: plan.status === 'completed' ? '#52c41a' :
                              plan.status === 'shooting' ? '#1677ff' :
                              plan.status === 'delayed' ? '#ff4d4f' :
                              plan.status === 'preparing' ? '#fa8c16' : '#d9d9d9',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: '#fff', fontSize: 20
                          }}>
                            {plan.status === 'completed' ? <CheckCircleOutlined /> :
                              plan.status === 'shooting' ? <PlayCircleOutlined /> :
                              plan.status === 'delayed' ? <CloudOutlined /> :
                              plan.status === 'preparing' ? <ClockCircleOutlined /> :
                              <span>{plan.scene_number}</span>}
                          </div>
                        }
                        title={
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <strong>{plan.scene_name}</strong>
                            <Tag>{plan.start_time} - {plan.end_time}</Tag>
                            <Tag color={plan.weather_forecast === '暴雨' ? 'red' : 'blue'}>
                              🌤 {plan.weather_forecast}
                            </Tag>
                            {plan.transition_time > 0 && <Tag color="orange">转场 {plan.transition_time}分钟</Tag>}
                          </div>
                        }
                        description={
                          <div style={{ marginTop: 4 }}>
                            <span style={{ marginRight: 16 }}>📍 {plan.location_name}</span>
                            <span style={{ marginRight: 16 }}>场次 {plan.scene_number}</span>
                            {plan.director_notes && <span style={{ color: '#fa8c16' }}>📝 {plan.director_notes}</span>}
                          </div>
                        }
                      />
                    </List.Item>
                  )}
                />
              )}
            </Card>
          </Col>

          <Col span={8}>
            <Card
              title={
                <span>
                  <ThunderboltOutlined style={{ color: '#ff4d4f' }} /> 设备超时预警
                  <Tag color="red" style={{ marginLeft: 8 }}>{warnings.length}</Tag>
                </span>
              }
              size="small"
              style={{ marginBottom: 16 }}
            >
              {warnings.length === 0 ? (
                <Empty description="暂无预警" image={Empty.PRESENTED_IMAGE_SIMPLE} />
              ) : (
                <List
                  size="small"
                  dataSource={warnings.slice(0, 8)}
                  renderItem={(w: any) => (
                    <div className="warning-item">
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <strong>{w.device_name}</strong>
                        <span style={{ fontSize: 12, color: '#888' }}>{w.plan_date}</span>
                      </div>
                      <div style={{ fontSize: 12, marginTop: 4 }}>{w.message}</div>
                      <div style={{ marginTop: 4, display: 'flex', gap: 12, fontSize: 12 }}>
                        <span>超时: <strong>{w.extra_hours.toFixed(1)}h</strong></span>
                        <span style={{ color: '#ff4d4f' }}>额外费用: <strong>¥{w.extra_cost.toFixed(0)}</strong></span>
                      </div>
                    </div>
                  )}
                />
              )}
            </Card>

            <Card title="📋 今日拍摄时间线" size="small">
              {timelineData.length === 0 ? (
                <Empty description="暂无时间线" image={Empty.PRESENTED_IMAGE_SIMPLE} />
              ) : (
                <Timeline items={timelineData} />
              )}
            </Card>
          </Col>
        </Row>
      )}
    </div>
  )
}
