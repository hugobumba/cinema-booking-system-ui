import { describe, expect, it } from 'vitest'
import { appTheme } from './appTheme'

describe('appTheme', () => {
  it('uses dark mode', () => {
    expect(appTheme.palette.mode).toBe('dark')
  })
})
