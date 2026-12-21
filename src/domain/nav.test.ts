import { describe, expect, it } from 'vitest'
import { navKind } from './nav'
import { arrival } from './journey'

describe('navKind', () => {
  it('pushes forward along onboarding and pops back', () => {
    expect(navKind('welcome', 'path')).toEqual({ kind: 'push', dir: 1 })
    expect(navKind('wizard', 'home')).toEqual({ kind: 'push', dir: 1 })
    expect(navKind('wizard', 'path')).toEqual({ kind: 'pop', dir: -1 })
    expect(navKind('home', 'welcome').kind).toBe('pop')
  })
  it('moves sideways between sections, in the direction of the menu', () => {
    expect(navKind('home', 'journey')).toEqual({ kind: 'side', dir: 1 })
    expect(navKind('guide', 'matches')).toEqual({ kind: 'side', dir: -1 })
    expect(navKind('docs', 'guide')).toEqual({ kind: 'side', dir: 1 })
  })
  it('treats documents as a step deeper into home', () => {
    expect(navKind('home', 'docs').kind).toBe('push')
    expect(navKind('docs', 'home').kind).toBe('pop')
  })
  it('rises into the final screen and pops out of it', () => {
    expect(navKind('journey', 'ready').kind).toBe('rise')
    expect(navKind('ready', 'home').kind).toBe('pop')
  })
})

describe('arrival', () => {
  it('announces a stage the candidate has not been shown yet', () => {
    expect(arrival('profile', 'matches')).toBe('matches')
    expect(arrival('matches', 'apply')).toBe('apply')
  })
  it('stays quiet when nothing is new or the candidate moved back', () => {
    expect(arrival('visa', 'visa')).toBeNull()
    expect(arrival('matches', 'profile')).toBeNull()
  })
  it('leaves the last stage to the final screen', () => {
    expect(arrival('arrive', 'ready')).toBeNull()
  })
})
