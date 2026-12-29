import { describe, expect, it } from 'vitest'
import { isTestVisitorHost } from './test-visitor.js'

describe('test visitor host gate', () => {
  it('only enables visitor entry on local and dynamic-menu preview hosts', () => {
    expect(isTestVisitorHost('fit-pro-player-git-menu-di-cac9a7-fabianoschmits-9996s-projects.vercel.app')).toBe(true)
    expect(isTestVisitorHost('localhost')).toBe(true)
    expect(isTestVisitorHost('127.0.0.1')).toBe(true)
    expect(isTestVisitorHost('fitpp.com.br')).toBe(false)
    expect(isTestVisitorHost('www.fitpp.com.br')).toBe(false)
    expect(isTestVisitorHost('fit-pro-player.vercel.app')).toBe(false)
  })
})
