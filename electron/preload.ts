import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  // 项目
  getProjects: () => ipcRenderer.invoke('get-projects'),
  getProject: (id: string) => ipcRenderer.invoke('get-project', id),
  createProject: (data: any) => ipcRenderer.invoke('create-project', data),
  updateProject: (id: string, data: any) => ipcRenderer.invoke('update-project', id, data),
  deleteProject: (id: string) => ipcRenderer.invoke('delete-project', id),

  // 场景
  getScenes: (projectId: string) => ipcRenderer.invoke('get-scenes', projectId),
  createScenes: (scenes: any[]) => ipcRenderer.invoke('create-scenes', scenes),
  updateScene: (id: string, data: any) => ipcRenderer.invoke('update-scene', id, data),

  // 演员
  getActors: () => ipcRenderer.invoke('get-actors'),
  createActor: (data: any) => ipcRenderer.invoke('create-actor', data),
  updateActorSchedule: (actorId: string, schedule: any) => ipcRenderer.invoke('update-actor-schedule', actorId, schedule),

  // 道具
  getProps: () => ipcRenderer.invoke('get-props'),
  createProp: (data: any) => ipcRenderer.invoke('create-prop', data),
  updateProp: (id: string, data: any) => ipcRenderer.invoke('update-prop', id, data),

  // 设备
  getDevices: () => ipcRenderer.invoke('get-devices'),
  createDevice: (data: any) => ipcRenderer.invoke('create-device', data),
  updateDevice: (id: string, data: any) => ipcRenderer.invoke('update-device', id, data),

  // 场地
  getLocations: () => ipcRenderer.invoke('get-locations'),
  createLocation: (data: any) => ipcRenderer.invoke('create-location', data),
  updateLocation: (id: string, data: any) => ipcRenderer.invoke('update-location', id, data),

  // 拍摄计划
  getShootingPlans: (projectId: string) => ipcRenderer.invoke('get-shooting-plans', projectId),
  generateShootingPlan: (projectId: string) => ipcRenderer.invoke('generate-shooting-plan', projectId),
  updateShootingPlan: (id: string, data: any) => ipcRenderer.invoke('update-shooting-plan', id, data),
  approveShootingPlan: (id: string, approver: string) => ipcRenderer.invoke('approve-shooting-plan', id, approver),

  // 审批
  getApprovals: (projectId?: string) => ipcRenderer.invoke('get-approvals', projectId),
  createApproval: (data: any) => ipcRenderer.invoke('create-approval', data),
  processApproval: (id: string, status: string, comment: string, processor: string) => ipcRenderer.invoke('process-approval', id, status, comment, processor),

  // 拍摄状态
  updateSceneStatus: (planId: string, sceneId: string, status: string, data?: any) => ipcRenderer.invoke('update-scene-status', planId, sceneId, status, data),
  getDeviceWarnings: (projectId: string) => ipcRenderer.invoke('get-device-warnings', projectId),
  recordDeviceOvertime: (deviceId: string, planId: string, hours: number, extraCost: number) => ipcRenderer.invoke('record-device-overtime', deviceId, planId, hours, extraCost),

  // 素材管理
  getMaterials: (projectId: string) => ipcRenderer.invoke('get-materials', projectId),
  uploadMaterial: (data: any) => ipcRenderer.invoke('upload-material', data),
  verifyMaterialIntegrity: (materialId: string) => ipcRenderer.invoke('verify-material-integrity', materialId),
  getBackupReminders: (projectId: string) => ipcRenderer.invoke('get-backup-reminders', projectId),
  markBackupDone: (materialId: string) => ipcRenderer.invoke('mark-backup-done', materialId),

  // 后期制作
  getPostTasks: (projectId: string) => ipcRenderer.invoke('get-post-tasks', projectId),
  autoAssignPostTasks: (projectId: string) => ipcRenderer.invoke('auto-assign-post-tasks', projectId),
  updatePostTask: (id: string, data: any) => ipcRenderer.invoke('update-post-task', id, data),
  getPostStaff: () => ipcRenderer.invoke('get-post-staff'),
  createPostStaff: (data: any) => ipcRenderer.invoke('create-post-staff', data),
  getEscalatedTasks: () => ipcRenderer.invoke('get-escalated-tasks'),

  // 统计报表
  getStatistics: (projectId?: string, type?: string) => ipcRenderer.invoke('get-statistics', projectId, type),
  exportReport: (projectId: string, period: string, format: string) => ipcRenderer.invoke('export-report', projectId, period, format),

  // 剧本分解
  parseScript: (scriptContent: string, projectId: string) => ipcRenderer.invoke('parse-script', scriptContent, projectId),

  // 通用
  showOpenDialog: (options: any) => ipcRenderer.invoke('show-open-dialog', options),
  showSaveDialog: (options: any) => ipcRenderer.invoke('show-save-dialog', options)
})
