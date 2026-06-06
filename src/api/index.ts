const mockApi: any = {
  getProjects: () => Promise.resolve([]),
  getProject: () => Promise.resolve(null),
  createProject: () => Promise.resolve(null),
  updateProject: () => Promise.resolve(null),
  deleteProject: () => Promise.resolve(null),
  getScenes: () => Promise.resolve([]),
  createScenes: () => Promise.resolve(null),
  updateScene: () => Promise.resolve(null),
  getActors: () => Promise.resolve([]),
  createActor: () => Promise.resolve(null),
  updateActorSchedule: () => Promise.resolve(null),
  getProps: () => Promise.resolve([]),
  createProp: () => Promise.resolve(null),
  updateProp: () => Promise.resolve(null),
  getDevices: () => Promise.resolve([]),
  createDevice: () => Promise.resolve(null),
  updateDevice: () => Promise.resolve(null),
  getLocations: () => Promise.resolve([]),
  createLocation: () => Promise.resolve(null),
  updateLocation: () => Promise.resolve(null),
  getShootingPlans: () => Promise.resolve([]),
  generateShootingPlan: () => Promise.resolve([]),
  updateShootingPlan: () => Promise.resolve(null),
  approveShootingPlan: () => Promise.resolve(null),
  getApprovals: () => Promise.resolve([]),
  createApproval: () => Promise.resolve(null),
  processApproval: () => Promise.resolve(null),
  updateSceneStatus: () => Promise.resolve(null),
  getDeviceWarnings: () => Promise.resolve([]),
  recordDeviceOvertime: () => Promise.resolve(null),
  getMaterials: () => Promise.resolve([]),
  uploadMaterial: () => Promise.resolve(null),
  verifyMaterialIntegrity: () => Promise.resolve(null),
  getBackupReminders: () => Promise.resolve([]),
  markBackupDone: () => Promise.resolve(null),
  getPostStaff: () => Promise.resolve([]),
  createPostStaff: () => Promise.resolve(null),
  getPostTasks: () => Promise.resolve([]),
  autoAssignPostTasks: () => Promise.resolve([]),
  updatePostTask: () => Promise.resolve(null),
  getEscalatedTasks: () => Promise.resolve([]),
  getStatistics: () => Promise.resolve({
    progressByDate: [],
    scenesByStatus: [],
    plansByStatus: [],
    departmentStats: []
  }),
  exportReport: () => Promise.resolve(null),
  parseScript: () => Promise.resolve([])
}

export const api = (window as any).electronAPI || mockApi

export const projectApi = {
  list: () => api.getProjects(),
  get: (id: string) => api.getProject(id),
  create: (data: any) => api.createProject(data),
  update: (id: string, data: any) => api.updateProject(id, data),
  remove: (id: string) => api.deleteProject(id)
}

export const sceneApi = {
  list: (projectId: string) => api.getScenes(projectId),
  create: (scenes: any[]) => api.createScenes(scenes),
  update: (id: string, data: any) => api.updateScene(id, data)
}

export const actorApi = {
  list: () => api.getActors(),
  create: (data: any) => api.createActor(data),
  updateSchedule: (id: string, schedule: any) => api.updateActorSchedule(id, schedule)
}

export const propApi = {
  list: () => api.getProps(),
  create: (data: any) => api.createProp(data),
  update: (id: string, data: any) => api.updateProp(id, data)
}

export const deviceApi = {
  list: () => api.getDevices(),
  create: (data: any) => api.createDevice(data),
  update: (id: string, data: any) => api.updateDevice(id, data)
}

export const locationApi = {
  list: () => api.getLocations(),
  create: (data: any) => api.createLocation(data),
  update: (id: string, data: any) => api.updateLocation(id, data)
}

export const planApi = {
  list: (projectId: string) => api.getShootingPlans(projectId),
  generate: (projectId: string) => api.generateShootingPlan(projectId),
  update: (id: string, data: any) => api.updateShootingPlan(id, data),
  approve: (id: string, approver: string) => api.approveShootingPlan(id, approver)
}

export const approvalApi = {
  list: (projectId?: string) => api.getApprovals(projectId),
  create: (data: any) => api.createApproval(data),
  process: (id: string, status: string, comment: string, processor: string) =>
    api.processApproval(id, status, comment, processor)
}

export const shootingApi = {
  updateStatus: (planId: string, sceneId: string, status: string, data?: any) =>
    api.updateSceneStatus(planId, sceneId, status, data),
  warnings: (projectId: string) => api.getDeviceWarnings(projectId),
  recordOvertime: (deviceId: string, planId: string, hours: number, cost: number) =>
    api.recordDeviceOvertime(deviceId, planId, hours, cost)
}

export const materialApi = {
  list: (projectId: string) => api.getMaterials(projectId),
  upload: (data: any) => api.uploadMaterial(data),
  verify: (id: string) => api.verifyMaterialIntegrity(id),
  reminders: (projectId: string) => api.getBackupReminders(projectId),
  markBackup: (id: string) => api.markBackupDone(id)
}

export const postApi = {
  staff: () => api.getPostStaff(),
  createStaff: (data: any) => api.createPostStaff(data),
  tasks: (projectId: string) => api.getPostTasks(projectId),
  autoAssign: (projectId: string) => api.autoAssignPostTasks(projectId),
  updateTask: (id: string, data: any) => api.updatePostTask(id, data),
  escalated: () => api.getEscalatedTasks()
}

export const statsApi = {
  get: (projectId?: string, type?: string) => api.getStatistics(projectId, type),
  export: (projectId: string, period: string, format: string) =>
    api.exportReport(projectId, period, format)
}

export const scriptApi = {
  parse: (content: string, projectId: string) => api.parseScript(content, projectId)
}
