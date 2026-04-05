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

export interface Outfit {
    id: string
    name: string | null
    notes: string | null
    items: ClothingItem[]
}

export default function OutfitGallery() {
    const [outfits, setOutfits] = useState<Outfit[]>([])

    useEffect(() => {
        const fetchOutfits = async (): Promise<void> => {
            try {
                const res = await fetch(`${import.meta.env.VITE_API_URL}/outfits`)
                const data: Outfit[] = await res.json()
                setOutfits(data)
            } catch (err) {
                console.error("Failed to fetch outfits:", err)
            }
        }

        fetchOutfits()
    }, [])

    const handleDelete = async (e: MouseEvent<HTMLButtonElement>, id: string): Promise<void> => {
        e.stopPropagation()
        if (!confirm("Delete this outfit from your lookbook?")) return

        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/outfits/${id}`, {
                method: 'DELETE',
            })

            if (res.ok) {
                setOutfits((prev) => prev.filter((outfit) => outfit.id !== id))
            }
        } catch {
            alert("Delete failed")
        }
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {outfits.map((outfit) => (
                <div
                    key={outfit.id}
                    className="group bg-white rounded-3xl p-5 shadow-sm border border-slate-200 relative transition-all hover:shadow-md"
                >
                    <div className="absolute top-4 right-4 z-20 flex opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                            onClick={(e) => handleDelete(e, outfit.id)}
                            className="bg-white/90 backdrop-blur p-2 rounded-full shadow-sm hover:bg-red-50 text-red-500 border border-slate-100"
                        >
                            🗑️
                        </button>
                    </div>

                    <div className="mb-4 pr-10">
                        <h3 className="text-xl font-bold text-slate-900 leading-tight truncate">
                            {outfit.name || 'Untitled Look'}
                        </h3>
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-1">
                            {outfit.items.length} Items
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        {outfit.items.slice(0, 4).map((item) => (
                            <div key={item.id} className="aspect-square bg-slate-100 rounded-xl overflow-hidden">
                                <img
                                    src={item.imageUrl}
                                    alt={item.name}
                                    className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                                />
                            </div>
                        ))}
                    </div>

                    {outfit.items.length > 4 && (
                        <div className="mt-3 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            + {outfit.items.length - 4} more items
                        </div>
                    )}
                </div>
            ))}

            {outfits.length === 0 && (
                <div className="col-span-full py-16 text-center border-2 border-dashed border-slate-200 rounded-3xl text-slate-400 font-medium">
                    No outfits built.
                </div>
            )}
        </div>
    )
}