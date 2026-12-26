import { useForm } from "@mantine/form"
import { Button, Stack, Textarea, TextInput } from "@mantine/core"
import type { Project } from "../../../api/Api"
import { DisplayActionResult, DisplayFormError, useOnSubmitWithResult, type ActionPromiseResult } from "../../../shared/actionResult"

interface ProjectFormProps {
  project?: Project | null

  onSubmit: (values: Project) => Promise<ActionPromiseResult>
}

interface ProjectFormValues {
  description?: string | null
  id: number
  name?: string | null
  slug?: string | null
}

function convertProjectToFormValues(input?: Project | null | undefined): ProjectFormValues {
  if (!input) {
    return {
      id: 0,
    }
  } else {
    return {
      id: input.id,
      name: input.name,
      slug: input.slug,
      description: input.description,
    }
  }
}

function convertFormValuesToProject(input: ProjectFormValues): Project {
  return {
    ...input,
    links: [],
  } as unknown as Project
}

export default function ProjectForm({ project, onSubmit }: ProjectFormProps) {
  const [actionResult, onSubmitWithResult] = useOnSubmitWithResult<Project>(onSubmit)

  const form = useForm<ProjectFormValues>({
    mode: "controlled",
    initialValues: { ...convertProjectToFormValues(project) },
    validate: {
      name: (value) => (value ? null : "Name is required"),
      slug: (value) => {
        if (!value) return "URL name is required"
        if (!/^[a-z0-9-]+$/.test(value)) return "Slug may only include lowercase letters, numbers, and hyphens"
        return null
      },
    },
  })

  const onSubmitConverted = (values: ProjectFormValues) => onSubmitWithResult(convertFormValuesToProject(values))

  return (
    <form onSubmit={form.onSubmit(onSubmitConverted)}>
      <Stack gap="lg">
        <Stack gap="md">
          <TextInput label="Name" key="name" {...form.getInputProps("name")} placeholder="eg: Awesome Club" />

          <TextInput
            label="URL name"
            key="slug"
            {...form.getInputProps("slug")}
            placeholder="eg: awesome-club"
            error={form.errors.slug || (actionResult?.error === "SlugAlreadyTaken" ? "That project URL name is already taken" : undefined)}
          />

          <Textarea
            label="Description"
            rows={5}
            placeholder="Your project description"
            key="description"
            {...form.getInputProps("description")}
          />
        </Stack>

        <DisplayActionResult
          result={actionResult}
          handlers={{ SlugAlreadyTaken: <DisplayFormError heading={"That project URL name is already taken"} /> }}
        />

        <Button type="submit">{project ? "Update project" : "Create project"}</Button>
      </Stack>
    </form>
  )
}
