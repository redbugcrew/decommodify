import { Avatar as MantineAvatar } from "@mantine/core"
import { avatarUrl } from "./avatarHelpers"

interface AvatarProps {
  avatarId?: number
  alt?: string
}

export default function Avatar({ avatarId, alt }: AvatarProps) {
  return <MantineAvatar size={30} src={avatarId ? avatarUrl(avatarId) : undefined} alt={alt} radius={30} />
}
