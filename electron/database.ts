import { Low } from 'lowdb'
import { JSONFile } from 'lowdb/node'
import path from 'path'
import { app } from 'electron'
import fs from 'fs'
import { v4 as uuidv4 } from 'uuid'
import dayjs from 'dayjs'

interface DataSchema {
  projects: any[]
  scenes: any[]
  actors: any[]
  scene_actors: any[]
  props: any[]
  scene_props: any[]
  devices: any[]
  scene_devices: any[]
  locations: any[]
  shooting_plans: any[]
  approvals: any[]
  device_warnings: any[]
  materials: any[]
  post_staff: any[]
  post_tasks: any[]
  escalation_logs: any[]
}

let db: Low<DataSchema> | null = null

const defaultData: DataSchema = {
  projects: [],
  scenes: [],
  actors: [],
  scene_actors: [],
  props: [],
  scene_props: [],
  devices: [],
  scene_devices: [],
  locations: [],
  shooting_plans: [],
  approvals: [],
  device_warnings: [],
  materials: [],
  post_staff: [],
  post_tasks: [],
  escalation_logs: []
}

export function initDatabase() {
  const userDataPath = app.getPath('userData')
  if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true })
  }
  const dbPath = path.join(userDataPath, 'film-studio-data.json')
  const adapter = new JSONFile<DataSchema>(dbPath)
  db = new Low<DataSchema>(adapter, defaultData)
  db.read()
  seedInitialData()
}

export function getDatabase(): Low<DataSchema> {
  if (!db) {
    throw new Error('Database not initialized')
  }
  return db
}

export async function saveDb() {
  if (db) await db.write()
}

function seedInitialData() {
  const d = db!.data

  if (d.actors.length === 0) {
    d.actors = [
      { id: 'a1', name: '张伟', role_type: 'lead', contact: '13800138001', daily_rate: 5000, schedule: '{}', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 'a2', name: '李娜', role_type: 'lead', contact: '13800138002', daily_rate: 4500, schedule: '{}', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 'a3', name: '王强', role_type: 'supporting', contact: '13800138003', daily_rate: 2000, schedule: '{}', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 'a4', name: '刘芳', role_type: 'supporting', contact: '13800138004', daily_rate: 1800, schedule: '{}', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 'a5', name: '陈明', role_type: 'extra', contact: '13800138005', daily_rate: 500, schedule: '{}', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 'a6', name: '赵丽', role_type: 'extra', contact: '13800138006', daily_rate: 500, schedule: '{}', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') }
    ]
  }

  if (d.props.length === 0) {
    d.props = [
      { id: 'p1', name: '仿古桌椅', category: '家具', quantity: 10, available: 10, status: 'available', location: '道具库A区', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 'p2', name: '宝剑', category: '武器', quantity: 5, available: 5, status: 'available', location: '道具库B区', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 'p3', name: '古装-男装', category: '服装', quantity: 20, available: 20, status: 'available', location: '服装间1', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 'p4', name: '古装-女装', category: '服装', quantity: 15, available: 15, status: 'available', location: '服装间2', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 'p5', name: '烛台', category: '装饰', quantity: 8, available: 8, status: 'available', location: '道具库C区', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 'p6', name: '书卷', category: '道具', quantity: 30, available: 30, status: 'available', location: '道具库A区', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') }
    ]
  }

  if (d.devices.length === 0) {
    d.devices = [
      { id: 'd1', name: 'ARRI Alexa Mini', category: 'camera', model: 'Alexa Mini LF', status: 'available', hourly_rate: 800, current_user: '', current_plan: '', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 'd2', name: 'RED V-Raptor', category: 'camera', model: 'V-Raptor 8K', status: 'available', hourly_rate: 1000, current_user: '', current_plan: '', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 'd3', name: '索尼FX3', category: 'camera', model: 'FX3', status: 'available', hourly_rate: 300, current_user: '', current_plan: '', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 'd4', name: 'ARRI M18', category: 'lighting', model: 'M18 HMI', status: 'available', hourly_rate: 200, current_user: '', current_plan: '', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 'd5', name: 'Kino Flo 4Bank', category: 'lighting', model: 'Kino Flo 4Bank', status: 'available', hourly_rate: 100, current_user: '', current_plan: '', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 'd6', name: 'Sound Devices 888', category: 'audio', model: '888', status: 'available', hourly_rate: 250, current_user: '', current_plan: '', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 'd7', name: 'Sennheiser MKH 416', category: 'audio', model: 'MKH 416', status: 'available', hourly_rate: 80, current_user: '', current_plan: '', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 'd8', name: 'DJI Ronin 2', category: 'gimbal', model: 'Ronin 2', status: 'available', hourly_rate: 150, current_user: '', current_plan: '', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') }
    ]
  }

  if (d.locations.length === 0) {
    d.locations = [
      { id: 'l1', name: '横店影视城-明清宫苑', address: '浙江省东阳市横店镇', rental_status: 'available', rental_start: '', rental_end: '', hourly_cost: 5000, created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 'l2', name: '横店影视城-秦王宫', address: '浙江省东阳市横店镇', rental_status: 'available', rental_start: '', rental_end: '', hourly_cost: 6000, created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 'l3', name: '影棚A', address: '公司内部一号棚', rental_status: 'available', rental_start: '', rental_end: '', hourly_cost: 2000, created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 'l4', name: '影棚B', address: '公司内部二号棚', rental_status: 'available', rental_start: '', rental_end: '', hourly_cost: 2500, created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 'l5', name: '外景地-山区', address: '北京郊区', rental_status: 'available', rental_start: '', rental_end: '', hourly_cost: 1000, created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') }
    ]
  }

  if (d.post_staff.length === 0) {
    d.post_staff = [
      { id: 's1', name: '周剪辑师', position: 'editor', skill_level: 5, skills: 'Premiere,Avid,DaVinci', current_workload: 0, contact: 'zhou@studio.com', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 's2', name: '吴调色师', position: 'colorist', skill_level: 4, skills: 'DaVinci Resolve,Color Finale', current_workload: 0, contact: 'wu@studio.com', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 's3', name: '郑特效师', position: 'vfx', skill_level: 5, skills: 'Nuke,After Effects,Cinema 4D', current_workload: 0, contact: 'zheng@studio.com', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 's4', name: '孙音效师', position: 'sound', skill_level: 4, skills: 'Pro Tools,Logic Pro', current_workload: 0, contact: 'sun@studio.com', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 's5', name: '钱剪辑师', position: 'editor', skill_level: 3, skills: 'Premiere,Final Cut', current_workload: 0, contact: 'qian@studio.com', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') },
      { id: 's6', name: '冯特效师', position: 'vfx', skill_level: 3, skills: 'After Effects,Blender', current_workload: 0, contact: 'feng@studio.com', created_at: dayjs().format('YYYY-MM-DD HH:mm:ss') }
    ]
  }

  db!.write()
}

export { uuidv4 }
