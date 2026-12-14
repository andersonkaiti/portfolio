import { env } from '@config/env'
import type { IGithubRepository } from './get-projects'

const REPOS_URL = 'https://api.github.com/users/andersonkaiti/repos'
const PAGE_SIZE = 100

export async function fetchRepositories(): Promise<IGithubRepository[]> {
  const repositories: IGithubRepository[] = []

  for (let page = 1; ; page++) {
    const response = await fetch(
      `${REPOS_URL}?per_page=${PAGE_SIZE}&page=${page}`,
      {
        headers: {
          Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        },
      },
    )

    if (!response.ok) {
      throw new Error(`GitHub repositories request failed: ${response.status}`)
    }

    const batch: IGithubRepository[] = await response.json()

    repositories.push(...batch)

    if (batch.length < PAGE_SIZE) {
      return repositories
    }
  }
}
