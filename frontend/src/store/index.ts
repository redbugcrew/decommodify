import { useDispatch, useSelector, useStore } from "react-redux"
import { configureStore } from "@reduxjs/toolkit"
import projectReducer, { projectLoaded, projectUpdated } from "./project"
import peopleReducer, { peopleLoaded, personUpdated } from "./people"
import meReducer, { meLoaded } from "./me"
import { getApi } from "../api"
import { redirect } from "react-router-dom"
import type { AppEvent, MeEvent, PeopleEvent, ProjectEvent } from "../api/Api"

const store = configureStore({
  reducer: {
    project: projectReducer,
    people: peopleReducer,
    me: meReducer,
  },
})

export type AppStore = typeof store
export type RootState = ReturnType<AppStore["getState"]>
export type AppDispatch = AppStore["dispatch"]

export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
export const useAppStore = useStore.withTypes<AppStore>()

async function loadProjectData(projectId: number, store: AppStore, api: ReturnType<typeof getApi>): Promise<Response | null> {
  return api.api
    .getProjectState(projectId)
    .then((response) => {
      store.dispatch(peopleLoaded(response.data.people))
      store.dispatch(projectLoaded(response.data.project))

      return null
    })
    .catch((error) => {
      if (error.response?.status === 401) {
        console.error("Unauthorized:", error)
        return redirect("/auth/login")
      } else {
        console.error("Error loading initial data:", error)
        return null
      }
    })
}

async function loadMeData(projectId: number, store: AppStore, api: ReturnType<typeof getApi>): Promise<Response | null> {
  return api.api
    .getMyState(projectId)
    .then((response) => {
      store.dispatch(meLoaded(response.data))
      return null
    })
    .catch((error) => {
      if (error.response?.status === 401) {
        console.error("Unauthorized:", error)
        return redirect("/auth/login")
      } else {
        console.error("Error loading 'me' data:", error)
        return null
      }
    })
}

export async function loadInitialProjectData(projectId: number): Promise<boolean> {
  const api = getApi()

  const dataHasLoaded = store.getState().project?.id == projectId

  if (dataHasLoaded) {
    return true
  } else {
    console.log("Loading initial data from API for project", projectId, "...")
    return loadMeData(projectId, store, api)
      .then(() => loadProjectData(projectId, store, api))
      .then(() => true)
  }
}

export async function handleMeEvent(event: MeEvent) {
  if (event.PersonLoaded) {
    store.dispatch(meLoaded(event.PersonLoaded))
  }
}

export async function handleProjectEvent(event: ProjectEvent) {
  if ("ProjectUpdated" in event && event.ProjectUpdated) {
    store.dispatch(projectUpdated(event.ProjectUpdated))
  }
}

export async function handlePeopleEvent(event: PeopleEvent) {
  if (event.PersonUpdated) {
    store.dispatch(personUpdated(event.PersonUpdated))
  }
}

export async function handleAppEvent(event: AppEvent) {
  console.log("Handling AppEvent:", event)

  if ("MeEvent" in event && event.MeEvent) {
    handleMeEvent(event.MeEvent)
  } else if ("ProjectEvent" in event && event.ProjectEvent) {
    handleProjectEvent(event.ProjectEvent)
  } else if ("PeopleEvent" in event && event.PeopleEvent) {
    handlePeopleEvent(event.PeopleEvent)
  } else {
    console.warn("Unknown event type:", event)
  }
}

export async function handleAppEvents(events: AppEvent[]) {
  events.forEach(handleAppEvent)
}

export interface OwnedAppEvent {
  author_id: number
  event: AppEvent
}

export async function handleOwnedAppEvent(current_user_id: number, event: OwnedAppEvent) {
  if (event.author_id !== current_user_id) {
    handleAppEvent(event.event)
  } else {
    console.log("Ignoring event authored by the current user:", event.author_id)
  }
}

export default store
