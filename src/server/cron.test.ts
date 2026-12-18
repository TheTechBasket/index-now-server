import { afterAll, beforeAll, expect, it } from 'vitest'
import { rmSync } from 'node:fs'

const TEST_DB = './data/test-cron.db'

beforeAll(() => {
  process.env.DATABASE_PATH = TEST_DB
})

afterAll(() => {
  for (const suffix of ['', '-wal', '-shm']) rmSync(TEST_DB + suffix, { force: true })
})

it('queues weekly and monthly behind a running daily, without overlap or duplicates', async () => {
  const { enqueueRun } = await import('./cron.ts')
  const log: string[] = []
  const run = async (interval: string) => {
    log.push(`start ${interval}`)
    await new Promise((r) => setTimeout(r, 5))
    log.push(`end ${interval}`)
    if (interval === 'daily') throw new Error('a failed run must not block the queue')
  }

  enqueueRun('daily', run)
  enqueueRun('weekly', run)
  enqueueRun('daily', run) // same interval still running: dropped
  await enqueueRun('monthly', run)

  expect(log).toEqual(['start daily', 'end daily', 'start weekly', 'end weekly', 'start monthly', 'end monthly'])
})
