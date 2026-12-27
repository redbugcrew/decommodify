export interface Level {
  id: string
  emoji: string
  name: string
  color: string
}

export interface LevelBudget {
  level: Level
  amount: number
}
