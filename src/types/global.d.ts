declare global {
  interface Window {
    electronAPI: {
      getProjects: () => Promise<any[]>
      getProject: (id: string) => Promise<any>
      createProject: (data: any) => Promise<string>
      updateProject: (id: string, data: any) => Promise<boolean>
      deleteProject: (id: string) => Promise<boolean>

      getScenes: (projectId: string) => Promise<any[]>
      createScenes: (scenes: any[]) => Promise<boolean>
      updateScene: (id: string, data: any) => Promise<boolean>

      getActors: () => Promise<any[]>
      createActor: (data: any) => Promise<string>
      updateActorSchedule: (actorId: string, schedule: any) => Promise<boolean>

      getProps: () => Promise<any[]>
      createProp: (data: any) => Promise<string>
      updateProp: (id: string, data: any) => Promise<boolean>

      getDevices: () => Promise<any[]>
      createDevice: (data: any) => Promise<string>
      updateDevice: (id: string, data: any) => Promise<boolean>

      getLocations: () => Promise<any[]>
      createLocation: (data: any) => Promise<string>
      updateLocation: (id: string, data: any) => Promise<boolean>

      getShootingPlans: (projectId: string) => Promise<any[]>
      generateShootingPlan: (projectId: string) => Promise<any[]>
      updateShootingPlan: (id: string, data: any) => Promise<boolean>
      approveShootingPlan: (id: string, approver: string) => Promise<boolean>

      getApprovals: (projectId?: string) => Promise<any[]>
      createApproval: (data: any) => Promise<string>
      processApproval: (id: string, status: string, comment: string, processor: string) => Promise<boolean>

      updateSceneStatus: (planId: string, sceneId: string, status: string, data?: any) => Promise<boolean>
      getDeviceWarnings: (projectId: string) => Promise<any[]>
      recordDeviceOvertime: (deviceId: string, planId: string, hours: number, extraCost: number) => Promise<boolean>

      getMaterials: (projectId: string) => Promise<any[]>
      uploadMaterial: (data: any) => Promise<string>
      verifyMaterialIntegrity: (materialId: string) => Promise<any>
      getBackupReminders: (projectId: string) => Promise<any[]>
      markBackupDone: (materialId: string) => Promise<boolean>

      getPostTasks: (projectId: string) => Promise<any[]>
      autoAssignPostTasks: (projectId: string) => Promise<any[]>
      updatePostTask: (id: string, data: any) => Promise<boolean>
      getPostStaff: () => Promise<any[]>
      createPostStaff: (data: any) => Promise<string>
      getEscalatedTasks: () => Promise<any[]>

      getStatistics: (projectId?: string, type?: string) => Promise<any>
      exportReport: (projectId: string, period: string, format: string) => Promise<string | null>

      parseScript: (scriptContent: string, projectId: string) => Promise<any[]>

      showOpenDialog: (options: any) => Promise<any>
      showSaveDialog: (options: any) => Promise<any>
    }
  }
}

export {}
