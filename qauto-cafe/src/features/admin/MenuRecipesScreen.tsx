import { useState } from 'react'
import type { Data } from '../../app/useData'
import { repo } from '../../db/repo'
import type { MenuItem, Category, RecipeLine } from '../../db/schema'
import { CrudList } from '../../components/CrudList'
import { Modal } from '../../components/Modal'
import { RecipeEditor } from '../../components/RecipeEditor'
import { formatQar } from '../../domain/money'
import { Button } from '../../components/ui/button'
import { addOnCategory, isAddOn, priceLabel } from '../../domain/addOns'

export function MenuRecipesScreen({ data, refresh }: { data: Data; refresh: () => Promise<void> }) {
  const [recipeItem, setRecipeItem] = useState<MenuItem | null>(null)
  const [recipe, setRecipe] = useState<RecipeLine[]>([])
  const openRecipe = (it: MenuItem) => { setRecipeItem(it); setRecipe(it.recipe) }
  const saveRecipe = async () => { if (!recipeItem) return; await repo.put('menuItems', { ...recipeItem, recipe }); setRecipeItem(null); await refresh() }
  const addOnCat = addOnCategory(data.categories)
  const addOns = data.menuItems.filter(i => isAddOn(i, addOnCat))
  const drinks = data.menuItems.filter(i => !isAddOn(i, addOnCat))
  // Add-ons live in their own category so the till shows them on one tab. The
  // first add-on saved on a fresh install creates that category.
  const saveAddOn = async (r: MenuItem) => {
    let catId = addOnCat?.id
    if (!catId) {
      catId = crypto.randomUUID()
      await repo.put('categories', { id: catId, name: 'Add-Ons', sortOrder: data.categories.length + 1 })
    }
    await repo.put('menuItems', { ...r, categoryId: catId, addOn: true, active: true })
    await refresh()
  }
  const recipeButton = (i: MenuItem) => (
    <Button variant="outline" size="sm" className="mt-1 h-8 justify-self-start px-3 text-xs" onClick={() => openRecipe(i)}>Edit recipe</Button>
  )
  return (
    <div className="grid gap-6">
      <CrudList<Category>
        title="Categories"
        rows={[...data.categories].sort((a, b) => a.sortOrder - b.sortOrder)}
        fields={[{ name: 'name', label: 'Name' }, { name: 'sortOrder', label: 'Sort order', type: 'number' }]}
        rowLabel={c => <strong className="font-semibold">{c.name}</strong>}
        empty={() => ({ name: '', sortOrder: data.categories.length + 1 })}
        onSave={async r => { await repo.put('categories', r); await refresh() }}
        onDelete={async id => { await repo.remove('categories', id); await refresh() }}
      />
      <CrudList<MenuItem>
        title="Menu Items"
        rows={drinks}
        searchText={i => `${i.name} ${data.categories.find(c => c.id === i.categoryId)?.name ?? ''}`}
        searchPlaceholder="Search menu items by name or category…"
        fields={[
          { name: 'name', label: 'Name' },
          { name: 'categoryId', label: 'Category', type: 'select', options: data.categories.filter(c => c.id !== addOnCat?.id).map(c => ({ value: c.id, label: c.name })) },
          { name: 'price', label: 'Price (QAR)', type: 'number' },
        ]}
        rowLabel={i => (
          <div className="grid gap-1">
            <strong className="font-semibold">{i.name}</strong>
            <span className="text-xs text-muted-foreground tabular-nums">{formatQar(i.price)} · {i.recipe.length} ingredient(s)</span>
            {recipeButton(i)}
          </div>
        )}
        empty={() => ({ name: '', categoryId: data.categories.find(c => c.id !== addOnCat?.id)?.id ?? '', price: 0, active: true, recipe: [] })}
        onSave={async r => { await repo.put('menuItems', { ...r, active: true }); await refresh() }}
        onDelete={async id => { await repo.remove('menuItems', id); await refresh() }}
      />
      <CrudList<MenuItem>
        title="Add-ons"
        rows={addOns}
        fields={[
          { name: 'name', label: 'Name (e.g. Extra shot)' },
          { name: 'price', label: 'Price (QAR) — 0 for free', type: 'number' },
        ]}
        rowLabel={i => (
          <div className="grid gap-1">
            <strong className="font-semibold">{i.name}</strong>
            <span className="text-xs text-muted-foreground tabular-nums">{priceLabel(i)} · {i.recipe.length} ingredient(s)</span>
            {recipeButton(i)}
          </div>
        )}
        empty={() => ({ name: '', categoryId: addOnCat?.id ?? '', price: 0, active: true, recipe: [], addOn: true })}
        onSave={saveAddOn}
        onDelete={async id => { await repo.remove('menuItems', id); await refresh() }}
      />
      <Modal open={!!recipeItem} title={`Recipe — ${recipeItem?.name ?? ''}`} onClose={() => setRecipeItem(null)}>
        <div className="grid gap-3">
          <RecipeEditor ingredients={data.ingredients} recipe={recipe} onChange={setRecipe} />
          <Button size="lg" onClick={saveRecipe}>Save recipe</Button>
        </div>
      </Modal>
    </div>
  )
}
