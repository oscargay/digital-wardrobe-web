import { useEffect, useState, type MouseEvent } from 'react'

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

interface WardrobeGalleryProps {
    onItemClick: (item: ClothingItem) => void
    selectedIds: string[]
}

export default function WardrobeGallery({ onItemClick, selectedIds }: WardrobeGalleryProps) {
    const [items, setItems] = useState<ClothingItem[]>([])
    const [activeFilter, setActiveFilter] = useState<string>('All')
    const [showFavouritesOnly, setShowFavouritesOnly] = useState<boolean>(false)

    useEffect(() => {
        const loadItems = async () => {
            try {
                const res = await fetch(`${import.meta.env.VITE_API_URL}/clothes`)
                const data: ClothingItem[] = await res.json()
                setItems(data)
            } catch (err) {
                console.error(err)
            }
        }

        loadItems()
    }, [])

    const handleDelete = async (e: MouseEvent<HTMLButtonElement>, id: string): Promise<void> => {
        e.stopPropagation()
        if (!confirm("Remove this item from your wardrobe?")) return

        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/clothes/${id}`, {
                method: 'DELETE',
            })

            if (res.ok) {
                setItems(prevItems => prevItems.filter(item => item.id !== id))
            }
        } catch {
            alert("Delete failed")
        }
    }

    const toggleFavourite = async (e: MouseEvent<HTMLButtonElement>, id: string, currentStatus: boolean): Promise<void> => {
        e.stopPropagation()

        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/clothes/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isFavourite: !currentStatus }),
            })

            if (res.ok) {
                setItems(prevItems => prevItems.map(item =>
                    item.id === id ? { ...item, isFavourite: !currentStatus } : item
                ))
            }
        } catch (err) {
            console.error(err)
        }
    }

    const availableCategories = Array.from(
        new Map(
            items
                .filter(item => item.category)
                .map(item => [item.category!.id, item.category!])
        ).values()
    )

    const filteredItems = items.filter(item => {
        const matchesCategory = activeFilter === 'All' || item.categoryId === activeFilter
        const matchesFavourite = showFavouritesOnly ? item.isFavourite : true

        return matchesCategory && matchesFavourite
    })

    return (
        <div>
            {items.length > 0 && (
                <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide items-center">
                    <button
                        onClick={() => setShowFavouritesOnly(!showFavouritesOnly)}
                        className={`px-5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all uppercase tracking-widest ${showFavouritesOnly
                            ? 'bg-black text-white shadow-md'
                            : 'bg-white text-slate-500 border border-slate-200 hover:border-slate-400'
                            }`}
                    >
                        {showFavouritesOnly ? '★ Favourites' : '☆ Favourites'}
                    </button>

                    <div className="w-px h-6 bg-slate-300 mx-2"></div>

                    <button
                        onClick={() => setActiveFilter('All')}
                        className={`px-5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all uppercase tracking-widest ${activeFilter === 'All'
                            ? 'bg-black text-white shadow-md'
                            : 'bg-white text-slate-500 border border-slate-200 hover:border-slate-400'
                            }`}
                    >
                        All Items
                    </button>

                    {availableCategories.map((cat) => (
                        <button
                            key={cat.id}
                            onClick={() => setActiveFilter(cat.id)}
                            className={`px-5 py-2 rounded-full text-xs font-bold whitespace-nowrap uppercase tracking-widest transition-all ${activeFilter === cat.id
                                ? 'bg-black text-white shadow-md'
                                : 'bg-white text-slate-500 border border-slate-200 hover:border-slate-400'
                                }`}
                        >
                            {cat.name}
                        </button>
                    ))}
                </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {filteredItems.map((item) => {
                    const isSelected = selectedIds.includes(item.id)

                    return (
                        <div
                            key={item.id}
                            onClick={() => onItemClick(item)}
                            className={`
                                group cursor-pointer bg-white rounded-3xl overflow-hidden shadow-sm transition-all relative border-2
                                ${isSelected
                                    ? 'border-blue-600 ring-4 ring-blue-600/10 scale-[1.02] shadow-lg'
                                    : 'border-transparent hover:border-slate-200'
                                }
                            `}
                        >
                            {isSelected && (
                                <div className="absolute top-3 left-3 z-30 bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shadow-lg">
                                    ✓
                                </div>
                            )}

                            <div className="absolute top-3 right-3 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={(e) => toggleFavourite(e, item.id, item.isFavourite)}
                                    className="bg-white/90 backdrop-blur p-2 rounded-full shadow-sm hover:bg-white text-slate-600 border border-slate-100"
                                >
                                    {item.isFavourite ? '⭐' : '☆'}
                                </button>
                                <button
                                    onClick={(e) => handleDelete(e, item.id)}
                                    className="bg-white/90 backdrop-blur p-2 rounded-full shadow-sm hover:bg-red-50 text-red-500 border border-slate-100"
                                >
                                    🗑️
                                </button>
                            </div>

                            <div className="aspect-[4/5] bg-slate-100 overflow-hidden">
                                <img
                                    src={item.imageUrl}
                                    alt={item.name}
                                    className={`w-full h-full object-cover transition-transform duration-500 ${isSelected ? 'scale-110 opacity-90' : 'group-hover:scale-105'}`}
                                />
                            </div>

                            <div className="p-5">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-left text-[10px] font-black uppercase text-slate-400 tracking-widest">
                                            {item.category?.name}
                                        </p>
                                        <h3 className="text-lg text-left font-bold text-slate-900 leading-tight">
                                            {item.name}
                                        </h3>
                                    </div>
                                </div>

                                <div className="flex gap-2 mt-3">
                                    {item.brand && (
                                        <span className="text-[10px] font-bold bg-slate-100 px-2 py-1 rounded text-slate-500 uppercase">
                                            {item.brand}
                                        </span>
                                    )}
                                    {item.size && (
                                        <span className="text-[10px] font-bold bg-slate-100 px-2 py-1 rounded text-slate-500 uppercase">
                                            {item.size}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    )
                })}

                {items.length > 0 && filteredItems.length === 0 && (
                    <div className="col-span-full py-20 text-center border-2 border-dashed border-slate-200 rounded-3xl text-slate-400 font-medium">
                        No items match your selected filters.
                    </div>
                )}

                {items.length === 0 && (
                    <div className="col-span-full py-20 text-center border-2 border-dashed border-slate-200 rounded-3xl text-slate-400 font-medium">
                        No items found in your library.
                    </div>
                )}
            </div>
        </div>
    )
}