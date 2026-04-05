import { useState } from 'react'

export interface ClothingItem {
    id: string
    name: string
    imageUrl: string
    brand?: string
    color?: string
    size?: string
    isFavourite: boolean
    categoryId: string
}

interface OutfitBuilderProps {
    selectedItems: ClothingItem[]
    onRemove: (item: ClothingItem) => void
    onSuccess: () => void
}

export default function OutfitBuilder({ selectedItems, onRemove, onSuccess }: OutfitBuilderProps) {
    const [name, setName] = useState<string>('')
    const [loading, setLoading] = useState<boolean>(false)

    const handleSaveOutfit = async (): Promise<void> => {
        if (!name) {
            alert("Give your outfit a name!")
            return
        }

        setLoading(true)

        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/outfits`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name,
                    itemIds: selectedItems.map((i) => i.id)
                })
            })

            if (res.ok) {
                alert("Outfit saved to your Lookbook!")
                setName('')
                onSuccess()
            }
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="bg-white text-black p-6 rounded-3xl shadow-2xl border border-slate-200">
            <h2 className="text-xl font-black mb-6 tracking-widest uppercase">Outfit</h2>

            {selectedItems.length === 0 ? (
                <div className="py-12 text-center border-2 border-dashed border-slate-300 rounded-2xl text-slate-500 text-sm">
                    Select items from library <br /> to start building
                </div>
            ) : (
                <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-2">
                        {selectedItems.map((item) => (
                            <div key={item.id} className="relative group aspect-square rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                                <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                                <button
                                    onClick={() => onRemove(item)}
                                    className="absolute top-1 right-1 bg-red-500 text-white w-5 h-5 rounded-full text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                                >
                                    ✕
                                </button>
                            </div>
                        ))}
                    </div>

                    <div className="space-y-3">
                        <input
                            type="text"
                            placeholder="Outfit Name (e.g. Summer Mix)"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full border border-slate-300 p-3 rounded-xl text-sm focus:outline-none focus:border-slate-500 transition"
                        />
                        <button
                            onClick={handleSaveOutfit}
                            disabled={loading || selectedItems.length === 0}
                            className="w-full bg-black text-white py-4 rounded-xl font-bold uppercase tracking-tighter hover:bg-slate-800 transition disabled:bg-slate-300 disabled:text-slate-500"
                        >
                            {loading ? 'Saving...' : 'Finalize Look'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}