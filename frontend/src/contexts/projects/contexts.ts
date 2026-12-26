import { createContext } from "react"
import type { Project } from "../../api/Api"

export interface SelectedProjectData {
  project: Project
  canAccess: boolean
}

export const SelectedProjectContext = createContext<SelectedProjectData | undefined>(undefined)

interface MyProjectsContextType {
  myProjects: Project[]
  addProject: (project: Project) => void
}

export const MyProjectsContext = createContext<MyProjectsContextType>({
  myProjects: [],
  addProject: () => {},
})
