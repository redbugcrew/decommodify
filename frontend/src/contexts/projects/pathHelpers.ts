import { useParams } from "react-router-dom"

export function currentProjectPath(path: string, projectSlug?: string) {
  if (path.startsWith("/") && projectSlug) {
    return `/project/${projectSlug}${path}`
  } else {
    return path
  }
}

export function useCurrentProjectSlug(): string | undefined {
  const { projectSlug } = useParams<"projectSlug">()
  return projectSlug
}
