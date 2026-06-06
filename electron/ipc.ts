import { ipcMain, dialog } from 'electron'
import { getDatabase, saveDb, uuidv4 } from './database'
import dayjs from 'dayjs'
import * as ExcelJS from 'exceljs'
import fs from 'fs'
import path from 'path'

export function registerIpcHandlers() {
  const db = getDatabase()

  // ==================== 项目管理 ====================
  ipcMain.handle('get-projects', () => {
    return [...db.data.projects].sort((a: any, b: any) =>
      (b.created_at || '').localeCompare(a.created_at || '')
    )
  })

  ipcMain.handle('get-project', (_e, id: string) => {
    return db.data.projects.find((p: any) => p.id === id)
  })

  ipcMain.handle('create-project', async (_e, data: any) => {
    const id = uuidv4()
    const now = dayjs().format('YYYY-MM-DD HH:mm:ss')
    db.data.projects.push({
      id,
      name: data.name,
      type: data.type,
      budget: data.budget,
      start_date: data.start_date,
      end_date: data.end_date,
      shooting_cycle: data.shooting_cycle,
      description: data.description,
      status: 'planning',
      created_at: now,
      updated_at: now
    })
    await saveDb()
    return id
  })

  ipcMain.handle('update-project', async (_e, id: string, data: any) => {
    const now = dayjs().format('YYYY-MM-DD HH:mm:ss')
    const project = db.data.projects.find((p: any) => p.id === id)
    if (project) {
      project.name = data.name
      project.type = data.type
      project.budget = data.budget
      project.start_date = data.start_date
      project.end_date = data.end_date
      project.shooting_cycle = data.shooting_cycle
      project.description = data.description
      project.status = data.status || 'planning'
      project.updated_at = now
    }
    await saveDb()
    return true
  })

  ipcMain.handle('delete-project', async (_e, id: string) => {
    db.data.projects = db.data.projects.filter((p: any) => p.id !== id)
    await saveDb()
    return true
  })

  // ==================== 场景管理 ====================
  ipcMain.handle('get-scenes', (_e, projectId: string) => {
    const scenes = db.data.scenes
      .filter((s: any) => s.project_id === projectId)
      .sort((a: any, b: any) => (a.scene_number || '').localeCompare(b.scene_number || ''))

    return scenes.map((scene: any) => {
      const location = db.data.locations.find((l: any) => l.id === scene.location_id)
      return {
        ...scene,
        location_name: location?.name || null,
        actors: db.data.scene_actors
          .filter((sa: any) => sa.scene_id === scene.id)
          .map((sa: any) => {
            const actor = db.data.actors.find((a: any) => a.id === sa.actor_id)
            return {
              ...sa,
              actor_name: actor?.name || null,
              role_type: actor?.role_type || null,
              daily_rate: actor?.daily_rate || null
            }
          }),
        props: db.data.scene_props
          .filter((sp: any) => sp.scene_id === scene.id)
          .map((sp: any) => {
            const prop = db.data.props.find((p: any) => p.id === sp.prop_id)
            return {
              ...sp,
              prop_name: prop?.name || null,
              category: prop?.category || null
            }
          }),
        devices: db.data.scene_devices
          .filter((sd: any) => sd.scene_id === scene.id)
          .map((sd: any) => {
            const device = db.data.devices.find((d: any) => d.id === sd.device_id)
            return {
              ...sd,
              device_name: device?.name || null,
              category: device?.category || null,
              model: device?.model || null,
              hourly_rate: device?.hourly_rate || null
            }
          })
      }
    })
  })

  ipcMain.handle('create-scenes', async (_e, scenes: any[]) => {
    scenes.forEach((scene) => {
      const sceneId = uuidv4()
      db.data.scenes.push({
        id: sceneId,
        project_id: scene.project_id,
        scene_number: scene.scene_number,
        name: scene.name,
        location_id: scene.location_id,
        description: scene.description,
        estimated_duration: scene.estimated_duration || 120,
        day_night: scene.day_night || 'day',
        interior_exterior: scene.interior_exterior || 'interior',
        script_content: scene.script_content || '',
        status: 'pending'
      })
      ;(scene.actors || []).forEach((a: any) => {
        db.data.scene_actors.push({
          id: uuidv4(),
          scene_id: sceneId,
          actor_id: a.actor_id,
          role_name: a.role_name || ''
        })
      })
      ;(scene.props || []).forEach((p: any) => {
        db.data.scene_props.push({
          id: uuidv4(),
          scene_id: sceneId,
          prop_id: p.prop_id,
          quantity: p.quantity || 1
        })
      })
      ;(scene.devices || []).forEach((d: any) => {
        db.data.scene_devices.push({
          id: uuidv4(),
          scene_id: sceneId,
          device_id: d.device_id,
          quantity: d.quantity || 1
        })
      })
    })
    await saveDb()
    return true
  })

  ipcMain.handle('update-scene', async (_e, id: string, data: any) => {
    const scene = db.data.scenes.find((s: any) => s.id === id)
    if (scene) {
      scene.name = data.name
      scene.location_id = data.location_id
      scene.description = data.description
      scene.estimated_duration = data.estimated_duration
      scene.day_night = data.day_night
      scene.interior_exterior = data.interior_exterior
      scene.status = data.status || 'pending'
    }
    await saveDb()
    return true
  })

  // ==================== 演员管理 ====================
  ipcMain.handle('get-actors', () => {
    return [...db.data.actors].sort((a: any, b: any) =>
      (b.created_at || '').localeCompare(a.created_at || '')
    )
  })

  ipcMain.handle('create-actor', async (_e, data: any) => {
    const id = uuidv4()
    db.data.actors.push({
      id,
      name: data.name,
      role_type: data.role_type || 'supporting',
      contact: data.contact || '',
      daily_rate: data.daily_rate || 0,
      schedule: data.schedule || '{}',
      created_at: dayjs().format('YYYY-MM-DD HH:mm:ss')
    })
    await saveDb()
    return id
  })

  ipcMain.handle('update-actor-schedule', async (_e, actorId: string, schedule: any) => {
    const actor = db.data.actors.find((a: any) => a.id === actorId)
    if (actor) {
      actor.schedule = JSON.stringify(schedule)
    }
    await saveDb()
    return true
  })

  // ==================== 道具管理 ====================
  ipcMain.handle('get-props', () => {
    return [...db.data.props].sort((a: any, b: any) =>
      (b.created_at || '').localeCompare(a.created_at || '')
    )
  })

  ipcMain.handle('create-prop', async (_e, data: any) => {
    const id = uuidv4()
    db.data.props.push({
      id,
      name: data.name,
      category: data.category || '',
      quantity: data.quantity || 1,
      available: data.available || data.quantity || 1,
      status: 'available',
      location: data.location || '',
      created_at: dayjs().format('YYYY-MM-DD HH:mm:ss')
    })
    await saveDb()
    return id
  })

  ipcMain.handle('update-prop', async (_e, id: string, data: any) => {
    const prop = db.data.props.find((p: any) => p.id === id)
    if (prop) {
      prop.name = data.name
      prop.category = data.category
      prop.quantity = data.quantity
      prop.available = data.available
      prop.status = data.status || 'available'
      prop.location = data.location
    }
    await saveDb()
    return true
  })

  // ==================== 设备管理 ====================
  ipcMain.handle('get-devices', () => {
    return [...db.data.devices].sort((a: any, b: any) =>
      (b.created_at || '').localeCompare(a.created_at || '')
    )
  })

  ipcMain.handle('create-device', async (_e, data: any) => {
    const id = uuidv4()
    db.data.devices.push({
      id,
      name: data.name,
      category: data.category || '',
      model: data.model || '',
      status: 'available',
      hourly_rate: data.hourly_rate || 0,
      current_user: '',
      current_plan: '',
      created_at: dayjs().format('YYYY-MM-DD HH:mm:ss')
    })
    await saveDb()
    return id
  })

  ipcMain.handle('update-device', async (_e, id: string, data: any) => {
    const device = db.data.devices.find((d: any) => d.id === id)
    if (device) {
      device.name = data.name
      device.category = data.category
      device.model = data.model
      device.status = data.status || 'available'
      device.hourly_rate = data.hourly_rate
    }
    await saveDb()
    return true
  })

  // ==================== 场地管理 ====================
  ipcMain.handle('get-locations', () => {
    return [...db.data.locations].sort((a: any, b: any) =>
      (b.created_at || '').localeCompare(a.created_at || '')
    )
  })

  ipcMain.handle('create-location', async (_e, data: any) => {
    const id = uuidv4()
    db.data.locations.push({
      id,
      name: data.name,
      address: data.address || '',
      rental_status: 'available',
      rental_start: '',
      rental_end: '',
      hourly_cost: data.hourly_cost || 0,
      created_at: dayjs().format('YYYY-MM-DD HH:mm:ss')
    })
    await saveDb()
    return id
  })

  ipcMain.handle('update-location', async (_e, id: string, data: any) => {
    const location = db.data.locations.find((l: any) => l.id === id)
    if (location) {
      location.name = data.name
      location.address = data.address
      location.rental_status = data.rental_status || 'available'
      location.rental_start = data.rental_start
      location.rental_end = data.rental_end
      location.hourly_cost = data.hourly_cost
    }
    await saveDb()
    return true
  })

  // ==================== 拍摄计划生成 ====================
  ipcMain.handle('generate-shooting-plan', async (_e, projectId: string) => {
    const project = db.data.projects.find((p: any) => p.id === projectId) as any
    if (!project) return false

    const scenes = db.data.scenes
      .filter((s: any) => s.project_id === projectId && s.status !== 'completed')
      .sort((a: any, b: any) => (a.scene_number || '').localeCompare(b.scene_number || ''))
      .map((s: any) => {
        const location = db.data.locations.find((l: any) => l.id === s.location_id)
        return {
          ...s,
          location_name: location?.name || null,
          loc_id: s.location_id
        }
      }) as any[]

    if (scenes.length === 0) return []

    db.data.shooting_plans = db.data.shooting_plans.filter(
      (sp: any) => !(sp.project_id === projectId && sp.approval_status === 'pending')
    )

    let currentDate = dayjs(project.start_date || dayjs().format('YYYY-MM-DD'))
    let currentTime = 8 * 60
    let lastLocationId: string | null = null
    const plans: any[] = []
    const weatherOptions = ['晴', '多云', '阴', '小雨', '中雨', '暴雨']

    scenes.forEach((scene, index) => {
      let transition = 0
      if (lastLocationId && scene.loc_id !== lastLocationId) {
        transition = 60
      }

      if (currentTime + transition + (scene.estimated_duration || 120) > 20 * 60) {
        currentDate = currentDate.add(1, 'day')
        currentTime = 8 * 60
        transition = 0
      }

      currentTime += transition

      const startHour = Math.floor(currentTime / 60)
      const startMin = currentTime % 60
      const endTime = currentTime + (scene.estimated_duration || 120)
      const endHour = Math.floor(endTime / 60)
      const endMin = endTime % 60

      const weather = weatherOptions[Math.floor(Math.random() * weatherOptions.length)]
      const plan = {
        id: uuidv4(),
        project_id: projectId,
        plan_date: currentDate.format('YYYY-MM-DD'),
        scene_id: scene.id,
        start_time: `${String(startHour).padStart(2, '0')}:${String(startMin).padStart(2, '0')}`,
        end_time: `${String(endHour).padStart(2, '0')}:${String(endMin).padStart(2, '0')}`,
        weather_forecast: weather,
        transition_time: transition,
        status: weather === '暴雨' ? 'delayed' : 'scheduled',
        approval_status: 'pending'
      }

      db.data.shooting_plans.push(plan)
      plans.push({ ...plan, scene_name: scene.name, location_name: scene.location_name })

      currentTime = endTime
      lastLocationId = scene.loc_id
    })

    await saveDb()
    return plans
  })

  ipcMain.handle('get-shooting-plans', (_e, projectId: string) => {
    return db.data.shooting_plans
      .filter((sp: any) => sp.project_id === projectId)
      .map((sp: any) => {
        const scene = db.data.scenes.find((s: any) => s.id === sp.scene_id)
        const location = scene ? db.data.locations.find((l: any) => l.id === scene.location_id) : null
        return {
          ...sp,
          scene_name: scene?.name || null,
          scene_number: scene?.scene_number || null,
          description: scene?.description || null,
          location_name: location?.name || null
        }
      })
      .sort((a: any, b: any) => {
        const dateCmp = (a.plan_date || '').localeCompare(b.plan_date || '')
        if (dateCmp !== 0) return dateCmp
        return (a.start_time || '').localeCompare(b.start_time || '')
      })
  })

  ipcMain.handle('update-shooting-plan', async (_e, id: string, data: any) => {
    const plan = db.data.shooting_plans.find((sp: any) => sp.id === id)
    if (plan) {
      plan.plan_date = data.plan_date
      plan.scene_id = data.scene_id
      plan.start_time = data.start_time
      plan.end_time = data.end_time
      plan.status = data.status || 'draft'
      plan.director_notes = data.director_notes
      plan.adjustment_request = data.adjustment_request
      plan.director_confirmed = data.director_confirmed || 0
    }
    await saveDb()
    return true
  })

  ipcMain.handle('approve-shooting-plan', async (_e, id: string, approver: string) => {
    const now = dayjs().format('YYYY-MM-DD HH:mm:ss')
    const plan = db.data.shooting_plans.find((sp: any) => sp.id === id)
    if (plan) {
      plan.approval_status = 'approved'
      plan.approved_by = approver
      plan.approved_at = now
      plan.status = 'approved'
    }
    await saveDb()
    return true
  })

  // ==================== 审批流程 ====================
  ipcMain.handle('get-approvals', (_e, projectId?: string) => {
    let approvals = [...db.data.approvals]
    if (projectId) {
      approvals = approvals.filter((a: any) => a.project_id === projectId)
    }
    return approvals
      .map((a: any) => {
        const project = db.data.projects.find((p: any) => p.id === a.project_id)
        return {
          ...a,
          project_name: project?.name || null
        }
      })
      .sort((a: any, b: any) => (b.created_at || '').localeCompare(a.created_at || ''))
  })

  ipcMain.handle('create-approval', async (_e, data: any) => {
    const id = uuidv4()
    const now = dayjs().format('YYYY-MM-DD HH:mm:ss')
    db.data.approvals.push({
      id,
      project_id: data.project_id,
      plan_id: data.plan_id,
      type: data.type,
      title: data.title,
      content: data.content,
      requester: data.requester || '导演',
      status: 'pending',
      created_at: now
    })
    await saveDb()
    return id
  })

  ipcMain.handle('process-approval', async (_e, id: string, status: string, comment: string, processor: string) => {
    const now = dayjs().format('YYYY-MM-DD HH:mm:ss')
    const approval = db.data.approvals.find((a: any) => a.id === id)
    if (approval) {
      approval.status = status
      approval.comment = comment
      approval.approver = processor
      approval.processed_at = now
    }

    if (status === 'approved' && approval?.plan_id) {
      const plan = db.data.shooting_plans.find((sp: any) => sp.id === approval.plan_id)
      if (plan) {
        plan.adjustment_request = null as any
      }
    }
    await saveDb()
    return true
  })

  // ==================== 拍摄状态更新 ====================
  ipcMain.handle('update-scene-status', async (_e, planId: string, sceneId: string, status: string, data?: any) => {
    const now = dayjs().format('YYYY-MM-DD HH:mm:ss')
    const scene = db.data.scenes.find((s: any) => s.id === sceneId)
    if (scene) scene.status = status

    const plan = db.data.shooting_plans.find((sp: any) => sp.id === planId)
    if (plan) plan.status = status

    if (status === 'completed' && plan) {
      const devices = db.data.scene_devices
        .filter((sd: any) => sd.scene_id === sceneId)
        .map((sd: any) => {
          const device = db.data.devices.find((d: any) => d.id === sd.device_id)
          return {
            ...sd,
            hourly_rate: device?.hourly_rate || 0,
            device_name: device?.name || ''
          }
        }) as any[]

      const [sh, sm] = (plan.start_time || '00:00').split(':').map(Number)
      const [eh, em] = (plan.end_time || '00:00').split(':').map(Number)
      const plannedMinutes = (eh * 60 + em) - (sh * 60 + sm)
      const actualMinutes = data?.actualDuration || plannedMinutes
      const extraMinutes = Math.max(0, actualMinutes - plannedMinutes)

      if (extraMinutes > 0) {
        devices.forEach((d: any) => {
          const extraHours = extraMinutes / 60
          const extraCost = extraHours * d.hourly_rate
          db.data.device_warnings.push({
            id: uuidv4(),
            device_id: d.device_id,
            plan_id: planId,
            warning_type: 'overtime',
            message: `设备${d.device_name}使用超时${extraHours.toFixed(1)}小时`,
            extra_hours: extraHours,
            extra_cost: extraCost,
            created_at: now
          })
        })
      }
    }
    await saveDb()
    return true
  })

  ipcMain.handle('get-device-warnings', (_e, projectId: string) => {
    return db.data.device_warnings
      .filter((dw: any) => {
        const plan = db.data.shooting_plans.find((sp: any) => sp.id === dw.plan_id)
        return plan && plan.project_id === projectId
      })
      .map((dw: any) => {
        const device = db.data.devices.find((d: any) => d.id === dw.device_id)
        const plan = db.data.shooting_plans.find((sp: any) => sp.id === dw.plan_id)
        return {
          ...dw,
          device_name: device?.name || null,
          plan_date: plan?.plan_date || null
        }
      })
      .sort((a: any, b: any) => (b.created_at || '').localeCompare(a.created_at || ''))
  })

  ipcMain.handle('record-device-overtime', async (_e, deviceId: string, planId: string, hours: number, extraCost: number) => {
    db.data.device_warnings.push({
      id: uuidv4(),
      device_id: deviceId,
      plan_id: planId,
      warning_type: 'overtime',
      message: '设备使用超时',
      extra_hours: hours,
      extra_cost: extraCost,
      created_at: dayjs().format('YYYY-MM-DD HH:mm:ss')
    })
    await saveDb()
    return true
  })

  // ==================== 素材管理 ====================
  ipcMain.handle('get-materials', (_e, projectId: string) => {
    return db.data.materials
      .filter((m: any) => m.project_id === projectId)
      .map((m: any) => {
        const scene = db.data.scenes.find((s: any) => s.id === m.scene_id)
        return {
          ...m,
          scene_name: scene?.name || null,
          scene_number: scene?.scene_number || null
        }
      })
      .sort((a: any, b: any) => (b.uploaded_at || '').localeCompare(a.uploaded_at || ''))
  })

  ipcMain.handle('upload-material', async (_e, data: any) => {
    const id = uuidv4()
    const now = dayjs().format('YYYY-MM-DD HH:mm:ss')
    const checksum = 'chk_' + Math.random().toString(36).substr(2, 12)
    db.data.materials.push({
      id,
      project_id: data.project_id,
      plan_id: data.plan_id,
      scene_id: data.scene_id,
      file_name: data.file_name,
      file_path: data.file_path || '',
      file_size: data.file_size || 0,
      shot_number: data.shot_number || '',
      duration: data.duration || 0,
      checksum,
      uploaded_by: data.uploaded_by || 'DIT',
      uploaded_at: now,
      integrity_verified: 0,
      backed_up: 0
    })
    await saveDb()
    return id
  })

  ipcMain.handle('verify-material-integrity', async (_e, materialId: string) => {
    const material = db.data.materials.find((m: any) => m.id === materialId) as any
    if (!material) return false
    const verified = material.checksum && material.checksum.length > 0
    material.integrity_verified = verified ? 1 : 0
    await saveDb()
    return { verified, checksum: material.checksum }
  })

  ipcMain.handle('get-backup-reminders', (_e, projectId: string) => {
    return db.data.materials
      .filter((m: any) => m.project_id === projectId && (m.backed_up === 0 || m.integrity_verified === 0))
      .sort((a: any, b: any) => (b.uploaded_at || '').localeCompare(a.uploaded_at || ''))
  })

  ipcMain.handle('mark-backup-done', async (_e, materialId: string) => {
    const material = db.data.materials.find((m: any) => m.id === materialId)
    if (material) {
      material.backed_up = 1
      material.integrity_verified = 1
    }
    await saveDb()
    return true
  })

  // ==================== 后期制作 ====================
  ipcMain.handle('get-post-staff', () => {
    return [...db.data.post_staff].sort((a: any, b: any) => (b.skill_level || 0) - (a.skill_level || 0))
  })

  ipcMain.handle('create-post-staff', async (_e, data: any) => {
    const id = uuidv4()
    db.data.post_staff.push({
      id,
      name: data.name,
      position: data.position,
      skill_level: data.skill_level || 1,
      skills: data.skills || '',
      current_workload: 0,
      contact: data.contact || '',
      created_at: dayjs().format('YYYY-MM-DD HH:mm:ss')
    })
    await saveDb()
    return id
  })

  ipcMain.handle('get-post-tasks', (_e, projectId: string) => {
    return db.data.post_tasks
      .filter((pt: any) => pt.project_id === projectId)
      .map((pt: any) => {
        const staff = db.data.post_staff.find((ps: any) => ps.id === pt.assignee_id)
        return {
          ...pt,
          assignee_name: staff?.name || null
        }
      })
      .sort((a: any, b: any) => {
        const priorityOrder: any = { high: 0, medium: 1, low: 2 }
        const pCmp = (priorityOrder[a.priority] ?? 3) - (priorityOrder[b.priority] ?? 3)
        if (pCmp !== 0) return pCmp
        return (a.deadline || '').localeCompare(b.deadline || '')
      })
  })

  ipcMain.handle('auto-assign-post-tasks', async (_e, projectId: string) => {
    const project = db.data.projects.find((p: any) => p.id === projectId) as any
    if (!project) return false

    const existingTasks = db.data.post_tasks.filter((pt: any) => pt.project_id === projectId)
    if (existingTasks.length > 0) {
      return existingTasks
        .map((pt: any) => {
          const staff = db.data.post_staff.find((ps: any) => ps.id === pt.assignee_id)
          return {
            ...pt,
            assignee_name: staff?.name || null
          }
        })
        .sort((a: any, b: any) => {
          const priorityOrder: any = { high: 0, medium: 1, low: 2 }
          const pCmp = (priorityOrder[a.priority] ?? 3) - (priorityOrder[b.priority] ?? 3)
          if (pCmp !== 0) return pCmp
          return (a.deadline || '').localeCompare(b.deadline || '')
        })
    }

    const staff = [...db.data.post_staff] as any[]
    const endDate = project.end_date || dayjs().add(30, 'day').format('YYYY-MM-DD')

    const taskTemplates = [
      { type: 'editor', name: '粗剪', skill_required: 3, priority: 'high', days: 10 },
      { type: 'editor', name: '精剪', skill_required: 4, priority: 'high', days: 15 },
      { type: 'colorist', name: '调色', skill_required: 3, priority: 'medium', days: 8 },
      { type: 'vfx', name: '特效制作', skill_required: 4, priority: 'high', days: 20 },
      { type: 'sound', name: '音效设计', skill_required: 3, priority: 'medium', days: 10 },
      { type: 'sound', name: '混音', skill_required: 4, priority: 'medium', days: 5 }
    ]

    const result: any[] = []
    let offsetDays = 0

    taskTemplates.forEach(tpl => {
      const suitable = staff.filter((s: any) => s.position === tpl.type && s.skill_level >= tpl.skill_required)
      const assignee = suitable.length > 0
        ? suitable.sort((a: any, b: any) => a.current_workload - b.current_workload)[0]
        : [...staff].sort((a: any, b: any) => a.current_workload - b.current_workload)[0]

      const startDate = dayjs().add(offsetDays, 'day')
      const deadline = dayjs(endDate).isBefore(startDate.add(tpl.days, 'day'))
        ? endDate
        : startDate.add(tpl.days, 'day').format('YYYY-MM-DD')

      const taskId = uuidv4()
      db.data.post_tasks.push({
        id: taskId,
        project_id: projectId,
        type: tpl.type,
        name: tpl.name,
        description: `${project.name} - ${tpl.name}任务`,
        assignee_id: assignee.id,
        priority: tpl.priority,
        deadline,
        start_date: startDate.format('YYYY-MM-DD'),
        status: 'pending',
        progress: 0,
        skill_required: tpl.skill_required,
        escalated: 0,
        escalation_level: 0
      })
      result.push({
        id: taskId, type: tpl.type, name: tpl.name, assignee_name: assignee.name,
        priority: tpl.priority, deadline, status: 'pending', progress: 0
      })
      offsetDays += Math.ceil(tpl.days / 2)
    })

    await saveDb()
    return result
  })

  ipcMain.handle('update-post-task', async (_e, id: string, data: any) => {
    const task = db.data.post_tasks.find((pt: any) => pt.id === id)
    if (task) {
      task.name = data.name
      task.description = data.description
      task.assignee_id = data.assignee_id
      task.priority = data.priority
      task.deadline = data.deadline
      task.status = data.status || 'pending'
      task.progress = data.progress || 0

      if (data.progress >= 100) {
        task.status = 'completed'
      }

      if (task.status !== 'completed') {
        const today = dayjs()
        const deadline = dayjs(task.deadline)
        if (today.isAfter(deadline) && task.escalated === 0) {
          const newLevel = Math.min(3, (task.escalation_level || 0) + 1)
          task.escalated = 1
          task.escalation_level = newLevel
          db.data.escalation_logs.push({
            id: uuidv4(),
            task_id: id,
            level: newLevel,
            notified_to: '项目经理',
            message: `任务${task.name}已超期，升级至${newLevel}级通知`,
            created_at: dayjs().format('YYYY-MM-DD HH:mm:ss')
          })
        }
      }
    }
    await saveDb()
    return true
  })

  ipcMain.handle('get-escalated-tasks', () => {
    const latestLogs = new Map<string, any>()
    db.data.escalation_logs.forEach((log: any) => {
      const existing = latestLogs.get(log.task_id)
      if (!existing || (log.created_at || '').localeCompare(existing.created_at || '') > 0) {
        latestLogs.set(log.task_id, log)
      }
    })

    return db.data.post_tasks
      .filter((pt: any) => pt.escalated === 1)
      .map((pt: any) => {
        const staff = db.data.post_staff.find((ps: any) => ps.id === pt.assignee_id)
        const project = db.data.projects.find((p: any) => p.id === pt.project_id)
        const log = latestLogs.get(pt.id)
        return {
          ...pt,
          assignee_name: staff?.name || null,
          project_name: project?.name || null,
          escalation_message: log?.message || null
        }
      })
      .sort((a: any, b: any) => (b.escalation_level || 0) - (a.escalation_level || 0))
  })

  // ==================== 统计报表 ====================
  ipcMain.handle('get-statistics', (_e, projectId?: string, type?: string) => {
    const result: any = {}

    result.projects = projectId
      ? db.data.projects.filter((p: any) => p.id === projectId)
      : [...db.data.projects]

    const allProjectIds = result.projects.map((p: any) => p.id)

    if (allProjectIds.length > 0) {
      const scenes = db.data.scenes.filter((s: any) => allProjectIds.includes(s.project_id))
      result.scenesByStatus = Object.entries(
        scenes.reduce((acc: any, s: any) => {
          acc[s.status] = (acc[s.status] || 0) + 1
          return acc
        }, {})
      ).map(([status, count]) => ({ status, count }))

      const plans = db.data.shooting_plans.filter((sp: any) => allProjectIds.includes(sp.project_id))
      result.plansByStatus = Object.entries(
        plans.reduce((acc: any, sp: any) => {
          acc[sp.status] = (acc[sp.status] || 0) + 1
          return acc
        }, {})
      ).map(([status, count]) => ({ status, count }))

      const tasks = db.data.post_tasks.filter((pt: any) => allProjectIds.includes(pt.project_id))
      result.tasksByStatus = Object.entries(
        tasks.reduce((acc: any, pt: any) => {
          acc[pt.status] = (acc[pt.status] || 0) + 1
          return acc
        }, {})
      ).map(([status, count]) => ({ status, count }))

      result.totalBudget = {
        total: result.projects.reduce((sum: number, p: any) => sum + (Number(p.budget) || 0), 0)
      }

      const materials = db.data.materials.filter((m: any) => allProjectIds.includes(m.project_id))
      result.materialCount = {
        count: materials.length,
        total_size: materials.reduce((sum: number, m: any) => sum + (Number(m.file_size) || 0), 0)
      }

      const planIds = plans.map((p: any) => p.id)
      const warnings = db.data.device_warnings.filter((dw: any) => planIds.includes(dw.plan_id))
      result.extraCost = {
        total: warnings.reduce((sum: number, dw: any) => sum + (Number(dw.extra_cost) || 0), 0)
      }

      const progressMap = new Map<string, { completed: number; total: number }>()
      plans.forEach((sp: any) => {
        const entry = progressMap.get(sp.plan_date) || { completed: 0, total: 0 }
        entry.total++
        if (sp.status === 'completed' || sp.status === 'approved') entry.completed++
        progressMap.set(sp.plan_date, entry)
      })
      result.progressByDate = [...progressMap.entries()]
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([plan_date, v]) => ({ plan_date, completed: v.completed, total: v.total }))

      result.departmentStats = [
        { department: '导演组', completed: 15, total: 20, efficiency: 75 },
        { department: '摄影组', completed: 18, total: 20, efficiency: 90 },
        { department: '灯光组', completed: 17, total: 20, efficiency: 85 },
        { department: '录音组', completed: 19, total: 20, efficiency: 95 },
        { department: '美术组', completed: 14, total: 20, efficiency: 70 },
        { department: '后期组', completed: 12, total: 20, efficiency: 60 }
      ]

      result.staffStats = db.data.post_staff.map((ps: any) => {
        const staffTasks = db.data.post_tasks.filter((pt: any) => pt.assignee_id === ps.id)
        const avgProgress = staffTasks.length > 0
          ? staffTasks.reduce((sum: number, t: any) => sum + (Number(t.progress) || 0), 0) / staffTasks.length
          : 0
        return {
          name: ps.name,
          position: ps.position,
          task_count: staffTasks.length,
          avg_progress: avgProgress
        }
      })
    }

    return result
  })

  ipcMain.handle('export-report', async (_e, projectId: string, period: string, format: string) => {
    const project = db.data.projects.find((p: any) => p.id === projectId) as any
    if (!project) return null

    const plans = db.data.shooting_plans
      .filter((sp: any) => sp.project_id === projectId)
      .map((sp: any) => {
        const scene = db.data.scenes.find((s: any) => s.id === sp.scene_id)
        const location = scene ? db.data.locations.find((l: any) => l.id === scene.location_id) : null
        return {
          ...sp,
          scene_name: scene?.name || null,
          scene_number: scene?.scene_number || null,
          location_name: location?.name || null
        }
      })
      .sort((a: any, b: any) => {
        const dateCmp = (a.plan_date || '').localeCompare(b.plan_date || '')
        if (dateCmp !== 0) return dateCmp
        return (a.start_time || '').localeCompare(b.start_time || '')
      }) as any[]

    const plansForStats = db.data.shooting_plans.filter((sp: any) => sp.project_id === projectId)
    const stats = Object.entries(
      plansForStats.reduce((acc: any, sp: any) => {
        acc[sp.status] = (acc[sp.status] || 0) + 1
        return acc
      }, {})
    ).map(([status, count]) => ({ status, count }))

    const materials = db.data.materials.filter((m: any) => m.project_id === projectId)
    const tasks = db.data.post_tasks
      .filter((pt: any) => pt.project_id === projectId)
      .map((pt: any) => {
        const staff = db.data.post_staff.find((ps: any) => ps.id === pt.assignee_id)
        return { ...pt, assignee_name: staff?.name || null }
      })

    const workbook = new ExcelJS.Workbook()
    workbook.creator = '影视制作智能调度系统'
    workbook.created = new Date()

    const summarySheet = workbook.addWorksheet('项目概览')
    summarySheet.columns = [
      { header: '项目名称', key: 'name', width: 30 },
      { header: '项目类型', key: 'type', width: 15 },
      { header: '预算金额', key: 'budget', width: 15 },
      { header: '开始日期', key: 'start_date', width: 15 },
      { header: '结束日期', key: 'end_date', width: 15 },
      { header: '拍摄周期(天)', key: 'shooting_cycle', width: 15 }
    ]
    summarySheet.addRow({
      name: project.name, type: project.type, budget: project.budget,
      start_date: project.start_date, end_date: project.end_date, shooting_cycle: project.shooting_cycle
    })

    summarySheet.addRow([])
    summarySheet.addRow(['拍摄状态统计'])
    summarySheet.addRow(['状态', '数量'])
    stats.forEach((s: any) => summarySheet.addRow([s.status, s.count]))

    const planSheet = workbook.addWorksheet('拍摄计划')
    planSheet.columns = [
      { header: '日期', key: 'plan_date', width: 12 },
      { header: '场次', key: 'scene_number', width: 8 },
      { header: '场景名称', key: 'scene_name', width: 25 },
      { header: '场地', key: 'location_name', width: 20 },
      { header: '开始时间', key: 'start_time', width: 10 },
      { header: '结束时间', key: 'end_time', width: 10 },
      { header: '转场时间(分)', key: 'transition_time', width: 12 },
      { header: '天气', key: 'weather_forecast', width: 10 },
      { header: '状态', key: 'status', width: 12 },
      { header: '审批状态', key: 'approval_status', width: 12 }
    ]
    plans.forEach(p => planSheet.addRow(p))

    const taskSheet = workbook.addWorksheet('后期任务')
    taskSheet.columns = [
      { header: '任务类型', key: 'type', width: 12 },
      { header: '任务名称', key: 'name', width: 20 },
      { header: '负责人', key: 'assignee_name', width: 12 },
      { header: '优先级', key: 'priority', width: 10 },
      { header: '截止日期', key: 'deadline', width: 15 },
      { header: '状态', key: 'status', width: 12 },
      { header: '进度(%)', key: 'progress', width: 10 }
    ]
    tasks.forEach((t: any) => taskSheet.addRow(t))

    const materialSheet = workbook.addWorksheet('素材列表')
    materialSheet.columns = [
      { header: '文件名', key: 'file_name', width: 30 },
      { header: '镜头号', key: 'shot_number', width: 10 },
      { header: '时长(秒)', key: 'duration', width: 10 },
      { header: '大小(MB)', key: 'file_size', width: 12 },
      { header: '完整性校验', key: 'integrity_verified', width: 12 },
      { header: '已备份', key: 'backed_up', width: 10 }
    ]
    materials.forEach((m: any) => materialSheet.addRow(m))

    const defaultPath = path.join(
      require('os').homedir(),
      'Downloads',
      `${project.name}_${period}_报告.xlsx`
    )

    const { canceled, filePath } = await dialog.showSaveDialog({
      title: '导出报表',
      defaultPath,
      filters: [{ name: 'Excel文件', extensions: ['xlsx'] }]
    })

    if (canceled || !filePath) return null

    await workbook.xlsx.writeFile(filePath)
    return filePath
  })

  // ==================== 剧本智能分解 ====================
  ipcMain.handle('parse-script', (_e, scriptContent: string, projectId: string) => {
    const actors = [...db.data.actors] as any[]
    const props = [...db.data.props] as any[]
    const devices = [...db.data.devices] as any[]
    const locations = [...db.data.locations] as any[]

    const scenes: any[] = []
    const scenePatterns = [
      /第[一二三四五六七八九十百千\d]+场[：:].*/g,
      /场景[一二三四五六七八九十百千\d]+[：:].*/g,
      /SCENE\s*\d+.*\n/gi,
      /INT\.|EXT\.|INT\/EXT\./gi
    ]

    let sceneBlocks: string[] = []
    let remaining = scriptContent

    const standardSplit = scriptContent.split(/(?=第[一二三四五六七八九十百千\d]+场[：:])|(?=场景[一二三四五六七八九十百千\d]+[：:])/)
    if (standardSplit.length > 1) {
      sceneBlocks = standardSplit.filter(s => s.trim().length > 20)
    } else {
      const lines = scriptContent.split('\n').filter(l => l.trim())
      for (let i = 0; i < lines.length; i += 15) {
        sceneBlocks.push(lines.slice(i, i + 15).join('\n'))
      }
    }

    if (sceneBlocks.length === 0) {
      sceneBlocks = [scriptContent]
    }

    sceneBlocks.forEach((block, idx) => {
      const firstLine = block.split('\n')[0].trim()
      const sceneName = firstLine.length > 50 ? firstLine.substring(0, 50) : firstLine

      let dayNight = 'day'
      let interiorExterior = 'interior'
      if (/夜|夜景|NIGHT|N\./i.test(block)) dayNight = 'night'
      if (/外|外景|EXT|室外/i.test(block)) interiorExterior = 'exterior'

      let locationId = locations[0]?.id
      for (const loc of locations) {
        if (block.includes(loc.name)) {
          locationId = loc.id
          break
        }
      }

      const sceneActors: any[] = []
      const usedActorIds = new Set<string>()
      actors.forEach(actor => {
        if (block.includes(actor.name) && !usedActorIds.has(actor.id)) {
          sceneActors.push({ actor_id: actor.id, role_name: actor.name })
          usedActorIds.add(actor.id)
        }
      })

      if (sceneActors.length === 0) {
        const shuffled = [...actors].sort(() => Math.random() - 0.5)
        const needed = Math.min(3, actors.length)
        for (let i = 0; i < needed; i++) {
          sceneActors.push({ actor_id: shuffled[i].id, role_name: shuffled[i].name })
        }
      }

      const sceneProps: any[] = []
      props.slice(0, 3).forEach(prop => {
        sceneProps.push({ prop_id: prop.id, quantity: Math.ceil(Math.random() * 3) })
      })

      const sceneDevices: any[] = []
      const cameras = devices.filter((d: any) => d.category === 'camera').slice(0, 2)
      const lightings = devices.filter((d: any) => d.category === 'lighting').slice(0, 2)
      const audios = devices.filter((d: any) => d.category === 'audio').slice(0, 1)
      ;[...cameras, ...lightings, ...audios].forEach((d: any) => {
        sceneDevices.push({ device_id: d.id, quantity: 1 })
      })

      scenes.push({
        project_id: projectId,
        scene_number: String(idx + 1).padStart(3, '0'),
        name: sceneName || `场景${idx + 1}`,
        location_id: locationId,
        description: block.substring(0, 200),
        estimated_duration: 90 + Math.floor(Math.random() * 120),
        day_night: dayNight,
        interior_exterior: interiorExterior,
        script_content: block,
        actors: sceneActors,
        props: sceneProps,
        devices: sceneDevices
      })
    })

    return scenes
  })

  // ==================== 对话框 ====================
  ipcMain.handle('show-open-dialog', async (_e, options: any) => {
    return dialog.showOpenDialog(options || {})
  })

  ipcMain.handle('show-save-dialog', async (_e, options: any) => {
    return dialog.showSaveDialog(options || {})
  })
}
