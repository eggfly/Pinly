import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { MCUType, PinAllocation, ConflictInfo, ProjectConfig } from '@/types'

interface PinStore {
  // 当前选择的微控制器
  selectedMCU: MCUType
  setSelectedMCU: (mcu: MCUType) => void
  
  // 引脚分配
  allocations: PinAllocation[]
  addAllocation: (allocation: PinAllocation) => void
  removeAllocation: (pinId: string) => void
  updateAllocation: (pinId: string, allocation: Partial<PinAllocation>) => void
  clearAllocations: () => void
  
  // 冲突检测
  conflicts: ConflictInfo[]
  setConflicts: (conflicts: ConflictInfo[]) => void
  addConflict: (conflict: ConflictInfo) => void
  removeConflict: (conflictId: string) => void
  
  // 项目配置
  currentProject: ProjectConfig | null
  setCurrentProject: (project: ProjectConfig | null) => void
  
  // 选中的引脚
  selectedPin: string | null
  setSelectedPin: (pinId: string | null) => void
  
  // 搜索和过滤
  searchQuery: string
  setSearchQuery: (query: string) => void
  filterType: string | null
  setFilterType: (type: string | null) => void
}

export const usePinStore = create<PinStore>()(
  devtools(
    (set, get) => ({
      // 初始状态
      selectedMCU: MCUType.ESP32,
      allocations: [],
      conflicts: [],
      currentProject: null,
      selectedPin: null,
      searchQuery: '',
      filterType: null,
      
      // MCU 相关操作
      setSelectedMCU: (mcu) => set({ selectedMCU: mcu }),
      
      // 引脚分配操作
      addAllocation: (allocation) => {
        const { allocations } = get()
        const existingIndex = allocations.findIndex(a => a.pinId === allocation.pinId)
        
        if (existingIndex >= 0) {
          // 更新现有分配
          const updated = [...allocations]
          updated[existingIndex] = { ...updated[existingIndex], ...allocation }
          set({ allocations: updated })
        } else {
          // 添加新分配
          set({ allocations: [...allocations, allocation] })
        }
      },
      
      removeAllocation: (pinId) => {
        const { allocations } = get()
        set({ allocations: allocations.filter(a => a.pinId !== pinId) })
      },
      
      updateAllocation: (pinId, updates) => {
        const { allocations } = get()
        const updated = allocations.map(a => 
          a.pinId === pinId ? { ...a, ...updates } : a
        )
        set({ allocations: updated })
      },
      
      clearAllocations: () => set({ allocations: [] }),
      
      // 冲突检测操作
      setConflicts: (conflicts) => set({ conflicts }),
      addConflict: (conflict) => {
        const { conflicts } = get()
        set({ conflicts: [...conflicts, conflict] })
      },
      removeConflict: (conflictId) => {
        const { conflicts } = get()
        set({ conflicts: conflicts.filter(c => c.type !== conflictId) })
      },
      
      // 项目操作
      setCurrentProject: (project) => set({ currentProject: project }),
      
      // 引脚选择
      setSelectedPin: (pinId) => set({ selectedPin: pinId }),
      
      // 搜索和过滤
      setSearchQuery: (query) => set({ searchQuery: query }),
      setFilterType: (type) => set({ filterType: type }),
    }),
    {
      name: 'pin-store',
    }
  )
)
