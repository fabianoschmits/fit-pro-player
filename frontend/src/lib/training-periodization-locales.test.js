import { expect, it } from 'vitest'
import { trainingPeriodizationLocale } from './training-periodization-locales.js'

it('translates the cycle draft collection in every exposed translated locale', () => {
  expect(trainingPeriodizationLocale('pt').Drafts).toBe('Rascunhos')
  expect(trainingPeriodizationLocale('pt')['Current cycle']).toBe('Ciclo atual')
  for (const language of ['de','es','fr','it','pl','tr','ru','zh','ko','hi']) {
    expect(trainingPeriodizationLocale(language).Drafts).toBeTruthy()
    expect(trainingPeriodizationLocale(language).Drafts).not.toBe('Drafts')
    expect(trainingPeriodizationLocale(language)['Current cycle']).toBeTruthy()
    expect(trainingPeriodizationLocale(language)['Current cycle']).not.toBe('Current cycle')
  }
})
