"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("electronAPI", {
  // 项目
  getProjects: () => electron.ipcRenderer.invoke("get-projects"),
  getProject: (id) => electron.ipcRenderer.invoke("get-project", id),
  createProject: (data) => electron.ipcRenderer.invoke("create-project", data),
  updateProject: (id, data) => electron.ipcRenderer.invoke("update-project", id, data),
  deleteProject: (id) => electron.ipcRenderer.invoke("delete-project", id),
  // 场景
  getScenes: (projectId) => electron.ipcRenderer.invoke("get-scenes", projectId),
  createScenes: (scenes) => electron.ipcRenderer.invoke("create-scenes", scenes),
  updateScene: (id, data) => electron.ipcRenderer.invoke("update-scene", id, data),
  // 演员
  getActors: () => electron.ipcRenderer.invoke("get-actors"),
  createActor: (data) => electron.ipcRenderer.invoke("create-actor", data),
  updateActorSchedule: (actorId, schedule) => electron.ipcRenderer.invoke("update-actor-schedule", actorId, schedule),
  // 道具
  getProps: () => electron.ipcRenderer.invoke("get-props"),
  createProp: (data) => electron.ipcRenderer.invoke("create-prop", data),
  updateProp: (id, data) => electron.ipcRenderer.invoke("update-prop", id, data),
  // 设备
  getDevices: () => electron.ipcRenderer.invoke("get-devices"),
  createDevice: (data) => electron.ipcRenderer.invoke("create-device", data),
  updateDevice: (id, data) => electron.ipcRenderer.invoke("update-device", id, data),
  // 场地
  getLocations: () => electron.ipcRenderer.invoke("get-locations"),
  createLocation: (data) => electron.ipcRenderer.invoke("create-location", data),
  updateLocation: (id, data) => electron.ipcRenderer.invoke("update-location", id, data),
  // 拍摄计划
  getShootingPlans: (projectId) => electron.ipcRenderer.invoke("get-shooting-plans", projectId),
  generateShootingPlan: (projectId) => electron.ipcRenderer.invoke("generate-shooting-plan", projectId),
  updateShootingPlan: (id, data) => electron.ipcRenderer.invoke("update-shooting-plan", id, data),
  approveShootingPlan: (id, approver) => electron.ipcRenderer.invoke("approve-shooting-plan", id, approver),
  // 审批
  getApprovals: (projectId) => electron.ipcRenderer.invoke("get-approvals", projectId),
  createApproval: (data) => electron.ipcRenderer.invoke("create-approval", data),
  processApproval: (id, status, comment, processor) => electron.ipcRenderer.invoke("process-approval", id, status, comment, processor),
  // 拍摄状态
  updateSceneStatus: (planId, sceneId, status, data) => electron.ipcRenderer.invoke("update-scene-status", planId, sceneId, status, data),
  getDeviceWarnings: (projectId) => electron.ipcRenderer.invoke("get-device-warnings", projectId),
  recordDeviceOvertime: (deviceId, planId, hours, extraCost) => electron.ipcRenderer.invoke("record-device-overtime", deviceId, planId, hours, extraCost),
  // 素材管理
  getMaterials: (projectId) => electron.ipcRenderer.invoke("get-materials", projectId),
  uploadMaterial: (data) => electron.ipcRenderer.invoke("upload-material", data),
  verifyMaterialIntegrity: (materialId) => electron.ipcRenderer.invoke("verify-material-integrity", materialId),
  getBackupReminders: (projectId) => electron.ipcRenderer.invoke("get-backup-reminders", projectId),
  markBackupDone: (materialId) => electron.ipcRenderer.invoke("mark-backup-done", materialId),
  // 后期制作
  getPostTasks: (projectId) => electron.ipcRenderer.invoke("get-post-tasks", projectId),
  autoAssignPostTasks: (projectId) => electron.ipcRenderer.invoke("auto-assign-post-tasks", projectId),
  updatePostTask: (id, data) => electron.ipcRenderer.invoke("update-post-task", id, data),
  getPostStaff: () => electron.ipcRenderer.invoke("get-post-staff"),
  createPostStaff: (data) => electron.ipcRenderer.invoke("create-post-staff", data),
  getEscalatedTasks: () => electron.ipcRenderer.invoke("get-escalated-tasks"),
  // 统计报表
  getStatistics: (projectId, type) => electron.ipcRenderer.invoke("get-statistics", projectId, type),
  exportReport: (projectId, period, format) => electron.ipcRenderer.invoke("export-report", projectId, period, format),
  // 剧本分解
  parseScript: (scriptContent, projectId) => electron.ipcRenderer.invoke("parse-script", scriptContent, projectId),
  // 通用
  showOpenDialog: (options) => electron.ipcRenderer.invoke("show-open-dialog", options),
  showSaveDialog: (options) => electron.ipcRenderer.invoke("show-save-dialog", options)
});
