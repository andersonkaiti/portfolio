import { env } from '@config/env'
import { cacheLife } from 'next/cache'

export interface IContributionData {
  date: string
  count: number
  level: number
}

export async function generateGitHubContributionData(
  fromDate: Date,
  toDate: Date,
): Promise<IContributionData[]> {
  const from = fromDate.toISOString()
  const to = toDate.toISOString()

  const query = `
    query($username: String!, $from: DateTime!, $to: DateTime!) {
      user(login: $username) {
        contributionsCollection(from: $from, to: $to) {
          contributionCalendar {  
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
              }
            }
          }
        }
      }
    }
  `

  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query,
      variables: {
        username: 'andersonkaiti',
        from,
        to,
      },
    }),
  })

  const json = await response.json()

  const weeks =
    json.data.user.contributionsCollection.contributionCalendar.weeks

  const data: IContributionData[] = []

  for (const week of weeks) {
    for (const day of week.contributionDays) {
      data.push({
        date: day.date,
        count: day.contributionCount,
        level: mapLevel(day.contributionLevel),
      })
    }
  }

  return data
}

export async function getContributionData() {
  'use cache'
  cacheLife('hours')

  const today = new Date()
  const oneYearAgo = new Date(today)
  oneYearAgo.setFullYear(today.getFullYear() - 1)

  const data = await generateGitHubContributionData(oneYearAgo, today)

  return { data, updatedAt: today.toISOString() }
}

function mapLevel(level: string): number {
  const map: Record<string, number> = {
    NONE: 0,
    FIRST_QUARTILE: 1,
    SECOND_QUARTILE: 2,
    THIRD_QUARTILE: 3,
    FOURTH_QUARTILE: 4,
  }

  return map[level] ?? 0
}
