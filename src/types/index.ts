export interface Project {
  id: string
  name: string
  type: string
  budget: number
  start_date: string
  end_date: string
  shooting_cycle: number
  status: string
  description: string
  created_at: string
  updated_at: string
}

export interface Scene {
  id: string
  project_id: string
  scene_number: string
  name: string
  location_id: string
  location_name?: string
  description: string
  estimated_duration: number
  day_night: string
  interior_exterior: string
  script_content: string
  status: string
  actors?: SceneActor[]
  props?: SceneProp[]
  devices?: SceneDevice[]
}

export interface SceneActor {
  id: string
  scene_id: string
  actor_id: string
  role_name: string
  actor_name?: string
  role_type?: string
  daily_rate?: number
}

export interface SceneProp {
  id: string
  scene_id: string
  prop_id: string
  quantity: number
  prop_name?: string
  category?: string
}

export interface SceneDevice {
  id: string
  scene_id: string
  device_id: string
  quantity: number
  device_name?: string
  category?: string
  model?: string
  hourly_rate?: number
}

export interface Actor {
  id: string
  name: string
  role_type: string
  contact: string
  daily_rate: number
  schedule: string
  created_at: string
}

export interface Prop {
  id: string
  name: string
  category: string
  quantity: number
  available: number
  status: string
  location: string
  created_at: string
}

export interface Device {
  id: string
  name: string
  category: string
  model: string
  status: string
  hourly_rate: number
  current_user: string
  current_plan: string
  created_at: string
}

export interface Location {
  id: string
  name: string
  address: string
  rental_status: string
  rental_start: string
  rental_end: string
  hourly_cost: number
  created_at: string
}

export interface ShootingPlan {
  id: string
  project_id: string
  plan_date: string
  scene_id: string
  scene_name?: string
  scene_number?: string
  start_time: string
  end_time: string
  status: string
  weather_forecast: string
  transition_time: number
  approval_status: string
  approved_by: string
  approved_at: string
  director_confirmed: number
  director_notes: string
  adjustment_request: string
  location_name?: string
  description?: string
}

export interface Approval {
  id: string
  project_id: string
  plan_id: string
  type: string
  title: string
  content: string
  status: string
  requester: string
  approver: string
  comment: string
  created_at: string
  processed_at: string
  project_name?: string
}

export interface DeviceWarning {
  id: string
  device_id: string
  plan_id: string
  warning_type: string
  message: string
  extra_hours: number
  extra_cost: number
  resolved: number
  created_at: string
  device_name?: string
  plan_date?: string
}

export interface Material {
  id: string
  project_id: string
  plan_id: string
  scene_id: string
  file_name: string
  file_path: string
  file_size: number
  shot_number: string
  duration: number
  checksum: string
  integrity_verified: number
  backed_up: number
  uploaded_by: string
  uploaded_at: string
  scene_name?: string
  scene_number?: string
}

export interface PostStaff {
  id: string
  name: string
  position: string
  skill_level: number
  skills: string
  current_workload: number
  contact: string
  created_at: string
}

export interface PostTask {
  id: string
  project_id: string
  type: string
  name: string
  description: string
  assignee_id: string
  priority: string
  deadline: string
  start_date: string
  status: string
  progress: number
  skill_required: number
  escalated: number
  escalation_level: number
  created_at: string
  assignee_name?: string
  project_name?: string
  escalation_message?: string
}

export interface Statistics {
  projects: Project[]
  scenesByStatus: { status: string; count: number }[]
  plansByStatus: { status: string; count: number }[]
  tasksByStatus: { status: string; count: number }[]
  totalBudget: { total: number }
  materialCount: { count: number; total_size: number }
  extraCost: { total: number }
  progressByDate: { plan_date: string; completed: number; total: number }[]
  departmentStats: { department: string; completed: number; total: number; efficiency: number }[]
  staffStats: { name: string; position: string; task_count: number; avg_progress: number }[]
}
