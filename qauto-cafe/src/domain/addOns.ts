import type { Category, MenuItem } from '../db/schema'
import { formatQar } from './money'

/** The category the till shows add-ons under ("Add-Ons", "Add ons", "Addons"…). */
export function addOnCategory(categories: Category[]): Category | undefined {
  return categories.find(c => /^add[\s-]?ons?$/i.test(c.name.trim()))
}

/** An add-on is flagged as one, or sits in the add-on category (older rows lack the flag). */
export function isAddOn(item: MenuItem, addOnCat: Category | undefined): boolean {
  return !!item.addOn || (!!addOnCat && item.categoryId === addOnCat.id)
}

/**
 * Free add-ons read "Free"; a paid one (extra shot, extra matcha) shows its price.
 * A regular item at 0 still shows QAR 0.00, so a missing price stays visible.
 */
export function priceLabel(item: Pick<MenuItem, 'price' | 'addOn'>): string {
  return item.addOn && item.price === 0 ? 'Free' : formatQar(item.price)
}
