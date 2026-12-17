import { describe, it, expect } from 'vitest'
import { addOnCategory, isAddOn, priceLabel } from './addOns'

const cats = [{ id: 'hot', name: 'Hot', sortOrder: 1 }, { id: 'ao', name: 'Add-Ons', sortOrder: 9 }]
const item = (o: object) => ({ id: 'x', name: 'X', categoryId: 'hot', price: 0, active: true, recipe: [], ...o })

describe('add-ons', () => {
  it('finds the add-on category by name', () => {
    expect(addOnCategory(cats)?.id).toBe('ao')
    expect(addOnCategory([{ id: 'a', name: 'addons', sortOrder: 1 }])?.id).toBe('a')
    expect(addOnCategory([cats[0]])).toBeUndefined()
  })
  it('counts flagged items and items in the add-on category', () => {
    const cat = addOnCategory(cats)
    expect(isAddOn(item({ addOn: true }), cat)).toBe(true)
    expect(isAddOn(item({ categoryId: 'ao' }), cat)).toBe(true)
    expect(isAddOn(item({}), cat)).toBe(false)
  })
  it('shows Free only for a free add-on', () => {
    expect(priceLabel({ price: 0, addOn: true })).toBe('Free')
    expect(priceLabel({ price: 3, addOn: true })).toMatch(/3\.00/)
    expect(priceLabel({ price: 0 })).toMatch(/0\.00/)
  })
})
