import { useState } from 'react';
import AddClothingItem from './components/AddClothingItem.tsx';
import WardrobeGallery from './components/WardrobeGallery.tsx';
import OutfitBuilder from './components/OutfitBuilder.tsx';
import OutfitGallery from './components/OutfitGallery.tsx';

export interface Category {
    id: string
    name: string
}

export interface ClothingItem {
    id: string
    name: string
    imageUrl: string
    brand?: string
    color?: string
    size?: string
    isFavourite: boolean
    categoryId: string
    category?: Category
}

function App() {
    const [selectedItems, setSelectedItems] = useState<ClothingItem[]>([])

    const toggleSelectItem = (item: ClothingItem) => {
        const isAlreadySelected = selectedItems.find(i => i.id === item.id)

        if (isAlreadySelected) {
            setSelectedItems(selectedItems.filter(i => i.id !== item.id))
        } else {
            setSelectedItems([...selectedItems, item])
        }
    }

    const clearSelection = () => setSelectedItems([])

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
            <header className="w-full bg-white border-b border-slate-200 px-8 py-4 mb-8">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <h1 className="text-2xl font-black italic tracking-tighter uppercase">Wardrobe_Lab</h1>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-6 space-y-12">
                <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-200 h-full">
                        <AddClothingItem />
                    </div>

                    <div className="h-full">
                        <OutfitBuilder
                            selectedItems={selectedItems}
                            onRemove={toggleSelectItem}
                            onSuccess={clearSelection}
                        />
                    </div>
                </section>

                <hr className="border-slate-200" />

                <section>
                    <div className="mb-8 items-end gap-3">
                        <h2 className="text-left text-3xl font-black tracking-tight">Library</h2>
                        <div className="h-1 flex-1 border-b-4 border-black mb-2 opacity-5"></div>
                    </div>

                    <div className="w-full">
                        <WardrobeGallery
                            onItemClick={toggleSelectItem}
                            selectedIds={selectedItems.map(i => i.id)}
                        />
                    </div>
                </section>

                <section>
                    <div className="mb-8 items-end gap-3">
                        <h2 className="text-left text-3xl font-black tracking-tight">Outfits</h2>
                        <div className="h-1 flex-1 border-b-4 border-black mb-2 opacity-5"></div>
                    </div>

                    <div className="w-full">
                        <OutfitGallery />
                    </div>
                </section>
            </main>
        </div>
    )
}

export default App