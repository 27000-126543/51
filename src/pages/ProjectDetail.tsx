import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Card, Tabs, Row, Col, Descriptions, Button, Table, Tag, Space,
  Upload, message, Modal, Form, Input, Select, InputNumber, List, Avatar, Empty, Divider
} from 'antd'
import {
  ArrowLeftOutlined,
  UploadOutlined,
  FileTextOutlined,
  ThunderboltOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  PlayCircleOutlined,
  TeamOutlined,
  PlusOutlined
} from '@ant-design/icons'
import { projectApi, sceneApi, scriptApi, actorApi, propApi, deviceApi, locationApi, planApi, materialApi, postApi, statsApi, shootingApi } from '../api'
import type { Project, Scene, Actor, Prop, Device, Location, ShootingPlan, Material, PostTask } from '../types'
import dayjs from 'dayjs'

const { TextArea } = Input

export default function ProjectDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const projectId = id as string

  const [project, setProject] = useState<Project | null>(null)
  const [scenes, setScenes] = useState<Scene[]>([])
  const [plans, setPlans] = useState<ShootingPlan[]>([])
  const [materials, setMaterials] = useState<Material[]>([])
  const [tasks, setTasks] = useState<PostTask[]>([])
  const [stats, setStats] = useState<any>(null)
  const [warnings, setWarnings] = useState<any[]>([])

  const [scriptModalOpen, setScriptModalOpen] = useState(false)
  const [scriptContent, setScriptContent] = useState('')
  const [parsedScenes, setParsedScenes] = useState<any[]>([])
  const [form] = Form.useForm()

  const [actors, setActors] = useState<Actor[]>([])
  const [props, setProps] = useState<Prop[]>([])
  const [devices, setDevices] = useState<Device[]>([])
  const [locations, setLocations] = useState<Location[]>([])

  useEffect(() => {
    loadAll()
  }, [projectId])

  const loadAll = async () => {
    const [p, s, pl, m, t, st, w, a, pr, d, l] = await Promise.all([
      projectApi.get(projectId),
      sceneApi.list(projectId),
      planApi.list(projectId),
      materialApi.list(projectId),
      postApi.tasks(projectId),
      statsApi.get(projectId),
      shootingApi.warnings(projectId),
      actorApi.list(),
      propApi.list(),
      deviceApi.list(),
      locationApi.list()
    ])
    setProject(p)
    setScenes(s)
    setPlans(pl)
    setMaterials(m)
    setTasks(t)
    setStats(st)
    setWarnings(w)
    setActors(a)
    setProps(pr)
    setDevices(d)
    setLocations(l)
  }

  const handleParseScript = async () => {
    if (!scriptContent.trim()) {
      message.warning('请输入或粘贴剧本内容')
      return
    }
    try {
      const result = await scriptApi.parse(scriptContent, projectId)
      setParsedScenes(result)
      message.success(`成功分解出 ${result.length} 个场景`)
    } catch (err: any) {
      message.error(err.message || '分解失败')
    }
  }

  const handleImportScenes = async () => {
    if (parsedScenes.length === 0) {
      message.warning('没有可导入的场景')
      return
    }
    await sceneApi.create(parsedScenes)
    message.success(`成功导入 ${parsedScenes.length} 个场景`)
    setScriptModalOpen(false)
    setParsedScenes([])
    setScriptContent('')
    loadAll()
  }

  const handleGeneratePlan = async () => {
    try {
      const result = await planApi.generate(projectId)
      if (result.length === 0) {
        message.warning('请先创建场景')
        return
      }
      message.success(`成功生成 ${result.length} 条拍摄计划`)
      loadAll()
    } catch (err: any) {
      message.error(err.message || '生成失败')
    }
  }

  const handleAssignPost = async () => {
    try {
      const result = await postApi.autoAssign(projectId)
      message.success(`成功分配 ${result.length} 个后期任务`)
      loadAll()
    } catch (err: any) {
      message.error(err.message || '分配失败')
    }
  }

  if (!project) return <Empty />

  const completedScenes = scenes.filter(s => s.status === 'completed').length
  const completedPlans = plans.filter(p => p.status === 'completed').length

  const progressPercent = plans.length > 0 ? Math.round((completedPlans / plans.length) * 100) : 0

  const sceneColumns = [
    { title: '场次', dataIndex: 'scene_number', width: 80 },
    { title: '场景名称', dataIndex: 'name' },
    { title: '场地', dataIndex: 'location_name', width: 150 },
    { title: '内/外景', dataIndex: 'interior_exterior', width: 80, render: (v: string) => v === 'interior' ? '内景' : '外景' },
    { title: '日/夜', dataIndex: 'day_night', width: 60, render: (v: string) => v === 'day' ? '日' : '夜' },
    { title: '预计时长(分钟)', dataIndex: 'estimated_duration', width: 120 },
    {
      title: '演员',
      width: 200,
      render: (_: any, r: Scene) => (r.actors || []).map(a => (
        <Tag key={a.id} color={a.role_type === 'lead' ? 'red' : a.role_type === 'extra' ? 'default' : 'blue'}>
          {a.actor_name}({a.role_type === 'lead' ? '主演' : a.role_type === 'extra' ? '群演' : '配角'})
        </Tag>
      ))
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (v: string) => {
        const map: any = {
          pending: { color: 'default', text: '待拍摄' },
          preparing: { color: 'orange', text: '准备中' },
          shooting: { color: 'green', text: '拍摄中' },
          completed: { color: 'blue', text: '已完成' },
          delayed: { color: 'red', text: '暴雨推迟' }
        }
        return <Tag color={map[v]?.color}>{map[v]?.text || v}</Tag>
      }
    }
  ]

  const planColumns = [
    { title: '日期', dataIndex: 'plan_date', width: 120 },
    { title: '场次', dataIndex: 'scene_number', width: 80 },
    { title: '场景', dataIndex: 'scene_name' },
    { title: '场地', dataIndex: 'location_name', width: 140 },
    { title: '时间', width: 130, render: (_: any, r: any) => `${r.start_time} - ${r.end_time}` },
    { title: '转场(分)', dataIndex: 'transition_time', width: 80 },
    {
      title: '天气',
      dataIndex: 'weather_forecast',
      width: 80,
      render: (v: string) => {
        const colors: any = { '晴': 'green', '多云': 'blue', '阴': 'default', '小雨': 'cyan', '中雨': 'orange', '暴雨': 'red' }
        return <Tag color={colors[v]}>{v}</Tag>
      }
    },
    {
      title: '审批状态',
      dataIndex: 'approval_status',
      width: 100,
      render: (v: string) => {
        const map: any = { pending: 'orange', approved: 'green', rejected: 'red' }
        return <Tag color={map[v]}>{v === 'pending' ? '待审批' : v === 'approved' ? '已通过' : '已拒绝'}</Tag>
      }
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (v: string) => {
        const map: any = {
          draft: 'default', scheduled: 'blue', approved: 'green',
          preparing: 'orange', shooting: 'cyan', completed: 'purple', delayed: 'red'
        }
        return <Tag color={map[v]}>{v}</Tag>
      }
    }
  ]

  const materialColumns = [
    { title: '文件名', dataIndex: 'file_name' },
    { title: '场次', dataIndex: 'scene_number', width: 80 },
    { title: '镜头号', dataIndex: 'shot_number', width: 100 },
    { title: '时长(秒)', dataIndex: 'duration', width: 80 },
    { title: '大小(MB)', dataIndex: 'file_size', width: 100, render: (v: number) => v?.toFixed(1) },
    {
      title: '完整性', dataIndex: 'integrity_verified', width: 100,
      render: (v: number) => v ? <Tag color="green">已校验</Tag> : <Tag color="orange">待校验</Tag>
    },
    {
      title: '备份', dataIndex: 'backed_up', width: 80,
      render: (v: number) => v ? <Tag color="green">已备份</Tag> : <Tag color="red">未备份</Tag>
    },
    { title: '上传者', dataIndex: 'uploaded_by', width: 100 },
    { title: '上传时间', dataIndex: 'uploaded_at', width: 160 }
  ]

  const taskColumns = [
    { title: '任务类型', dataIndex: 'type', width: 100,
      render: (v: string) => {
        const map: any = { editor: '剪辑', colorist: '调色', vfx: '特效', sound: '音效' }
        return map[v] || v
      }
    },
    { title: '任务名称', dataIndex: 'name' },
    { title: '负责人', dataIndex: 'assignee_name', width: 100 },
    {
      title: '优先级', dataIndex: 'priority', width: 80,
      render: (v: string) => {
        const map: any = { high: <Tag color="red">高</Tag>, medium: <Tag color="orange">中</Tag>, low: <Tag color="blue">低</Tag> }
        return map[v]
      }
    },
    { title: '截止日期', dataIndex: 'deadline', width: 120 },
    {
      title: '状态', dataIndex: 'status', width: 100,
      render: (v: string) => {
        const map: any = {
          pending: 'default', in_progress: 'blue', review: 'orange', completed: 'green', delayed: 'red'
        }
        return <Tag color={map[v]}>{v}</Tag>
      }
    },
    {
      title: '进度',
      width: 150,
      render: (_: any, r: PostTask) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ flex: 1, height: 8, background: '#f0f0f0', borderRadius: 4 }}>
            <div style={{
              width: `${r.progress || 0}%`, height: '100%', borderRadius: 4,
              background: (r.progress || 0) >= 100 ? '#52c41a' : '#1677ff'
            }} />
          </div>
          <span style={{ fontSize: 12, minWidth: 36 }}>{r.progress || 0}%</span>
        </div>
      )
    },
    {
      title: '升级', dataIndex: 'escalated', width: 80,
      render: (v: number, r: any) => v ? <Tag color="red">Lv.{r.escalation_level}</Tag> : <Tag>-</Tag>
    }
  ]

  return (
    <div>
      <div className="page-header" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/projects')}>返回</Button>
            <div>
              <h2 style={{ margin: 0 }}>{project.name}</h2>
              <Tag color="blue" style={{ marginTop: 4 }}>{project.type}</Tag>
            </div>
          </div>
          <Space>
            <Button icon={<FileTextOutlined />} onClick={() => setScriptModalOpen(true)}>剧本分解</Button>
            <Button icon={<CalendarOutlined />} onClick={handleGeneratePlan}>生成拍摄计划</Button>
            <Button icon={<TeamOutlined />} onClick={handleAssignPost}>分配后期任务</Button>
            <Button type="primary" onClick={() => navigate('/reports')}>导出报表</Button>
          </Space>
        </div>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <div className="stat-card">
            <div className="stat-label">总场景数</div>
            <div className="stat-value">{scenes.length}</div>
            <div style={{ color: '#8c8c8c', fontSize: 12 }}>已完成 {completedScenes}</div>
          </div>
        </Col>
        <Col span={6}>
          <div className="stat-card">
            <div className="stat-label">拍摄计划</div>
            <div className="stat-value">{plans.length}</div>
            <div style={{ color: '#8c8c8c', fontSize: 12 }}>已完成 {completedPlans} ({progressPercent}%)</div>
          </div>
        </Col>
        <Col span={6}>
          <div className="stat-card">
            <div className="stat-label">素材数量</div>
            <div className="stat-value">{materials.length}</div>
            <div style={{ color: '#8c8c8c', fontSize: 12 }}>
              待备份 {materials.filter(m => !m.backed_up).length}
            </div>
          </div>
        </Col>
        <Col span={6}>
          <div className="stat-card">
            <div className="stat-label">设备超时预警</div>
            <div className="stat-value" style={{ color: warnings.length > 0 ? '#ff4d4f' : '#52c41a' }}>
              {warnings.length}
            </div>
            <div style={{ color: '#8c8c8c', fontSize: 12 }}>
              额外费用 ¥{warnings.reduce((a, b) => a + (b.extra_cost || 0), 0).toFixed(0)}
            </div>
          </div>
        </Col>
      </Row>

      <Descriptions column={4} size="small" style={{ background: '#fff', padding: 16, borderRadius: 8, marginBottom: 16 }}>
        <Descriptions.Item label="项目类型">{project.type}</Descriptions.Item>
        <Descriptions.Item label="预算金额">¥{(project.budget || 0).toLocaleString()}</Descriptions.Item>
        <Descriptions.Item label="拍摄周期">{project.shooting_cycle}天</Descriptions.Item>
        <Descriptions.Item label="状态">
          <Tag color="blue">{project.status}</Tag>
        </Descriptions.Item>
        <Descriptions.Item label="开始日期">{project.start_date || '-'}</Descriptions.Item>
        <Descriptions.Item label="结束日期">{project.end_date || '-'}</Descriptions.Item>
        <Descriptions.Item label="描述" span={2}>{project.description || '-'}</Descriptions.Item>
      </Descriptions>

      <Card size="small">
        <Tabs
          items={[
            {
              key: 'scenes',
              label: (
                <span>
                  <FileTextOutlined /> 场景分解 ({scenes.length})
                </span>
              ),
              children: (
                <div>
                  {scenes.length === 0 ? (
                    <Empty description="暂无场景，点击上方「剧本分解」按钮导入" />
                  ) : (
                    <Table
                      size="small"
                      dataSource={scenes}
                      rowKey="id"
                      columns={sceneColumns}
                      pagination={{ pageSize: 8 }}
                      expandable={{
                        expandedRowRender: (record: Scene) => (
                          <div>
                            <Row gutter={16}>
                              <Col span={12}>
                                <h4 style={{ marginBottom: 8 }}>道具清单</h4>
                                <List
                                  size="small"
                                  dataSource={record.props}
                                  renderItem={(p: any) => (
                                    <List.Item>
                                      {p.prop_name} <Tag style={{ marginLeft: 8 }}>{p.category}</Tag>
                                      <span style={{ marginLeft: 'auto' }}>x{p.quantity}</span>
                                    </List.Item>
                                  )}
                                />
                              </Col>
                              <Col span={12}>
                                <h4 style={{ marginBottom: 8 }}>设备需求</h4>
                                <List
                                  size="small"
                                  dataSource={record.devices}
                                  renderItem={(d: any) => (
                                    <List.Item>
                                      {d.device_name} <Tag style={{ marginLeft: 8 }}>{d.category}</Tag>
                                      <span style={{ marginLeft: 8, color: '#8c8c8c' }}>{d.model}</span>
                                      <span style={{ marginLeft: 'auto' }}>¥{d.hourly_rate}/小时</span>
                                    </List.Item>
                                  )}
                                />
                              </Col>
                            </Row>
                            {record.script_content && (
                              <>
                                <Divider />
                                <h4 style={{ marginBottom: 8 }}>剧本内容</h4>
                                <div style={{ background: '#fafafa', padding: 12, borderRadius: 4, whiteSpace: 'pre-wrap', maxHeight: 200, overflowY: 'auto' }}>
                                  {record.script_content}
                                </div>
                              </>
                            )}
                          </div>
                        )
                      }}
                    />
                  )}
                </div>
              )
            },
            {
              key: 'plans',
              label: (
                <span>
                  <CalendarOutlined /> 拍摄计划 ({plans.length})
                </span>
              ),
              children: plans.length === 0 ? (
                <Empty description="暂无拍摄计划，点击上方「生成拍摄计划」按钮" />
              ) : (
                <Table size="small" dataSource={plans} rowKey="id" columns={planColumns} pagination={{ pageSize: 10 }} />
              )
            },
            {
              key: 'materials',
              label: (
                <span>
                  <UploadOutlined /> 素材管理 ({materials.length})
                </span>
              ),
              children: materials.length === 0 ? (
                <Empty description="暂无素材" />
              ) : (
                <Table size="small" dataSource={materials} rowKey="id" columns={materialColumns} pagination={{ pageSize: 10 }} />
              )
            },
            {
              key: 'post',
              label: (
                <span>
                  <PlayCircleOutlined /> 后期任务 ({tasks.length})
                </span>
              ),
              children: tasks.length === 0 ? (
                <Empty description="暂无后期任务，点击上方「分配后期任务」按钮" />
              ) : (
                <Table size="small" dataSource={tasks} rowKey="id" columns={taskColumns} pagination={{ pageSize: 10 }} />
              )
            },
            {
              key: 'warnings',
              label: (
                <span>
                  <ThunderboltOutlined /> 设备预警 ({warnings.length})
                </span>
              ),
              children: warnings.length === 0 ? (
                <Empty description="暂无设备超时预警" />
              ) : (
                <List
                  dataSource={warnings}
                  renderItem={(item: any) => (
                    <div className="warning-item">
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <strong>{item.device_name}</strong>
                        <Tag color="red">{item.plan_date}</Tag>
                      </div>
                      <div style={{ marginTop: 4, color: '#595959' }}>{item.message}</div>
                      <div style={{ marginTop: 4, display: 'flex', gap: 16 }}>
                        <span>超时：{item.extra_hours.toFixed(1)}小时</span>
                        <span style={{ color: '#ff4d4f' }}>额外费用：¥{item.extra_cost.toFixed(0)}</span>
                      </div>
                    </div>
                  )}
                />
              )
            }
          ]}
        />
      </Card>

      <Modal
        title="剧本智能分解"
        open={scriptModalOpen}
        onCancel={() => setScriptModalOpen(false)}
        width={900}
        footer={null}
      >
        <div style={{ marginBottom: 12 }}>
          <p style={{ color: '#666', margin: 0 }}>
            请粘贴剧本内容，系统将自动分解出拍摄场景、所需演员、道具清单和设备需求
          </p>
        </div>

        {parsedScenes.length === 0 ? (
          <>
            <TextArea
              rows={12}
              value={scriptContent}
              onChange={(e) => setScriptContent(e.target.value)}
              placeholder={`示例剧本格式：

第一场：皇宫大殿-日-内
人物：皇帝（张伟）、大臣（王强）、侍卫（陈明）
道具：龙椅、玉玺、宝剑
（大殿之上，皇帝端坐龙椅，大臣伏地跪拜...）

第二场：御花园-夜-外
人物：妃子（李娜）、宫女（赵丽）
...`}
              style={{ marginBottom: 16 }}
            />
            <div style={{ textAlign: 'right' }}>
              <Space>
                <Button onClick={() => setScriptModalOpen(false)}>取消</Button>
                <Button type="primary" icon={<ThunderboltOutlined />} onClick={handleParseScript}>
                  开始智能分解
                </Button>
              </Space>
            </div>
          </>
        ) : (
          <>
            <Alert message={`已成功分解出 ${parsedScenes.length} 个场景，请确认后导入`} type="success" showIcon style={{ marginBottom: 16 }} />
            <div style={{ maxHeight: 400, overflowY: 'auto', border: '1px solid #f0f0f0', borderRadius: 4, padding: 8 }}>
              {parsedScenes.map((s, idx) => (
                <Card key={idx} size="small" style={{ marginBottom: 8 }} title={`场次 ${s.scene_number}：${s.name}`}>
                  <Row gutter={12}>
                    <Col span={8}>
                      <div><strong>场地：</strong>{locations.find(l => l.id === s.location_id)?.name}</div>
                      <div><strong>内/外：</strong>{s.interior_exterior === 'interior' ? '内景' : '外景'}</div>
                      <div><strong>日/夜：</strong>{s.day_night === 'day' ? '日' : '夜'}</div>
                      <div><strong>预计时长：</strong>{s.estimated_duration}分钟</div>
                    </Col>
                    <Col span={8}>
                      <div><strong>演员：</strong></div>
                      {(s.actors || []).map((a: any, i: number) => (
                        <Tag key={i}>{actors.find(x => x.id === a.actor_id)?.name}</Tag>
                      ))}
                    </Col>
                    <Col span={8}>
                      <div><strong>设备：</strong></div>
                      {(s.devices || []).map((d: any, i: number) => (
                        <Tag key={i} color="blue">{devices.find(x => x.id === d.device_id)?.name}</Tag>
                      ))}
                    </Col>
                  </Row>
                </Card>
              ))}
            </div>
            <div style={{ marginTop: 16, textAlign: 'right' }}>
              <Space>
                <Button onClick={() => { setParsedScenes([]); }}>重新分解</Button>
                <Button onClick={() => setScriptModalOpen(false)}>取消</Button>
                <Button type="primary" onClick={handleImportScenes}>确认导入场景</Button>
              </Space>
            </div>
          </>
        )}
      </Modal>
    </div>
  )
}

function Alert(props: any) {
  const { message: msg, type, showIcon, children, style } = props
  const colors: any = { success: '#f6ffed', info: '#e6f4ff', warning: '#fffbe6', error: '#fff1f0' }
  const iconColors: any = { success: '#52c41a', info: '#1677ff', warning: '#faad14', error: '#ff4d4f' }
  return (
    <div style={{
      padding: '8px 16px', background: colors[type] || '#e6f4ff',
      borderRadius: 6, border: `1px solid ${iconColors[type] || '#1677ff'}40`,
      ...style
    }}>
      {showIcon && <span style={{ color: iconColors[type], marginRight: 8 }}>●</span>}
      <span style={{ color: iconColors[type] }}>{msg}</span>
      {children}
    </div>
  )
}
