import { useForm } from "@mantine/form"
import { Button, Stack, TextInput, Textarea } from "@mantine/core"
import { isValidEmail } from "../../utilities/validators"
import type { InvitePersonRequest } from "../../api/Api"
import { DisplayActionResult, useOnSubmitWithResult, type ActionPromiseResult } from "../../shared/actionResult"

interface InvitePersonFormValues {
  name: string
  email: string
  message: string
}

interface InvitePersonFormProps {
  onSubmit: (values: InvitePersonRequest) => Promise<ActionPromiseResult>
}

const defaultValues: InvitePersonFormValues = {
  name: "",
  email: "",
  message: "",
}

function convertToRequestValues(values: InvitePersonFormValues): InvitePersonRequest {
  return {
    name: values.name,
    email: values.email,
    message: values.message || null,
  }
}

export default function InvitePersonForm({ onSubmit }: InvitePersonFormProps) {
  const [actionResult, onSubmitWithResult] = useOnSubmitWithResult<InvitePersonRequest>(onSubmit)

  const form = useForm<InvitePersonFormValues>({
    mode: "controlled",
    initialValues: {
      ...defaultValues,
    },
    validate: {
      name: (value) => (value ? null : "Name is required"),
      email: (value) => (isValidEmail(value) ? null : "Invalid email"),
    },
  })

  return (
    <form onSubmit={form.onSubmit((values) => onSubmitWithResult(convertToRequestValues(values)))}>
      <Stack gap="lg">
        <Stack gap="md">
          <TextInput label="Name" withAsterisk placeholder="The name you know this person by" key="name" {...form.getInputProps("name")} />
          <TextInput label="Email" withAsterisk placeholder="Their email address" key="email" {...form.getInputProps("email")} />
          <Textarea
            label="Message"
            placeholder="Write something to this person about why you're inviting them"
            key="message"
            rows={5}
            {...form.getInputProps("message")}
          />
        </Stack>

        <DisplayActionResult result={actionResult} />

        <Button type="submit" loading={form.submitting}>
          Submit
        </Button>
      </Stack>
    </form>
  )
}
