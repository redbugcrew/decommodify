import { Navigate, RouterProvider, createBrowserRouter } from "react-router-dom"
import { Provider as ReduxProvider } from "react-redux"
import store from "./store"
import { MantineProvider } from "@mantine/core"
import { Notifications } from "@mantine/notifications"
import { Dashboard, EditPerson, BlankLayout, ProjectLayout } from "./pages"
import { EditProject, NewProject, LoadSelectedProject, LoadProjectState, LoadMyProjects } from "./contexts/projects"
import { buildRoutes as buildAuthRoutes } from "./contexts/auth"
import { InvitePerson, AcceptInvitation } from "./pages/invitations"
import { theme } from "./theme"

import "@mantine/core/styles.css"
import "@mantine/notifications/styles.css"
import { CommitmentsWizard } from "./contexts/commitments"

const router = createBrowserRouter([
  {
    path: "/auth",
    children: buildAuthRoutes(),
  },
  {
    path: "project/:projectSlug/pub",
    element: <LoadSelectedProject />,
    children: [
      {
        path: "invitation",
        children: [
          {
            path: "accept",
            element: <AcceptInvitation />,
          },
        ],
      },
    ],
  },
  {
    path: "/",
    element: <Navigate to="/project" replace />,
  },
  {
    path: "projects",
    element: <LoadMyProjects />,
    children: [
      {
        path: "",
        element: <BlankLayout />,
        children: [
          {
            path: "new",
            element: <NewProject />,
          },
        ],
      },
    ],
  },
  {
    path: "project",
    element: <LoadMyProjects withRedirect />,
    children: [
      {
        path: ":projectSlug",
        element: <LoadSelectedProject />,
        children: [
          {
            path: "",
            element: <LoadProjectState />,
            children: [
              {
                path: "",
                element: <ProjectLayout />,
                children: [
                  {
                    path: "",
                    element: <Navigate to="dashboard" replace />,
                  },
                  {
                    path: "dashboard",
                    element: <Dashboard />,
                  },
                  {
                    path: "invitations",
                    children: [
                      {
                        path: "new",
                        element: <InvitePerson />,
                      },
                    ],
                  },
                  {
                    path: "people/:personId/edit",
                    element: <EditPerson />,
                  },
                  {
                    path: "project_settings/edit",
                    element: <EditProject />,
                  },
                  {
                    path: "commitments",
                    children: [
                      {
                        path: "new",
                        element: <CommitmentsWizard />,
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
])

function App() {
  return (
    <MantineProvider defaultColorScheme="dark" theme={theme}>
      <Notifications />
      <ReduxProvider store={store}>
        <RouterProvider router={router} />
      </ReduxProvider>
    </MantineProvider>
  )
}

export default App
