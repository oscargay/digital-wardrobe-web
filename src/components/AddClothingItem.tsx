import { useState, useEffect, type FormEvent } from 'react'

export interface Category {
    id: string
    name: string
}

interface InputLabelProps {
    label: string
    value: string
    setter: (value: string) => void
    placeholder: string
}

export default function AddClothingItem() {
    const [categories, setCategories] = useState<Category[]>([])
    const [file, setFile] = useState<File | null>(null)

    const [name, setName] = useState<string>('')
    const [brand, setBrand] = useState<string>('')
    const [color, setColor] = useState<string>('')
    const [size, setSize] = useState<string>('')
    const [categoryId, setCategoryId] = useState<string>('')
    const [isFavourite, setIsFavourite] = useState<boolean>(false)

    const [loading, setLoading] = useState<boolean>(false)

    useEffect(() => {
        fetch(`${import.meta.env.VITE_API_URL}/categories`)
            .then(res => res.json())
            .then((data: Category[]) => {
                setCategories(data)
                if (data.length > 0) setCategoryId(data[0].id)
            })
    }, [])

    const handleUpload = async (e: FormEvent) => {
        e.preventDefault()
        if (!file || !categoryId) return alert("Photo and Category are required!")

        setLoading(true)
        try {
            const sigRes = await fetch(`${import.meta.env.VITE_API_URL}/images/signature`)
            const { timestamp, signature, folder } = await sigRes.json()

            const formData = new FormData()
            formData.append('file', file)
            formData.append('timestamp', timestamp)
            formData.append('signature', signature)
            formData.append('folder', folder)
            formData.append('api_key', import.meta.env.VITE_CLOUDINARY_API_KEY)

            const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
            const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
                method: 'POST',
                body: formData
            })
            const cloudData = await uploadRes.json()

            const saveRes = await fetch(`${import.meta.env.VITE_API_URL}/clothes`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name,
                    brand,
                    color,
                    size,
                    imageUrl: cloudData.secure_url,
                    categoryId,
                    isFavourite
                })
            })

            if (saveRes.ok) {
                alert("Item added successfully!")
                setName('')
                setBrand('')
                setColor('')
                setSize('')
                setFile(null)
                setIsFavourite(false)
            }
        } catch (err) {
            console.error(err)
            alert("Failed to add item.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleUpload} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col gap-4">
            <h2 className="text-xl font-bold border-b pb-2">New Clothing Item</h2>

            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <InputLabel label="Name" value={name} setter={setName} placeholder="Air Max 90" />
                    <InputLabel label="Brand" value={brand} setter={setBrand} placeholder="Nike" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <InputLabel label="Color" value={color} setter={setColor} placeholder="White/Blue" />
                    <InputLabel label="Size" value={size} setter={setSize} placeholder="UK 10 / M" />
                </div>

                <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Category</label>
                    <select
                        value={categoryId}
                        onChange={e => setCategoryId(e.target.value)}
                        className="w-full bg-slate-50 p-2.5 rounded-lg border border-transparent focus:border-black outline-none transition mt-1"
                    >
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                    </select>
                </div>

                <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-dashed border-slate-200">
                    <input
                        type="checkbox"
                        id="favourite"
                        checked={isFavourite}
                        onChange={e => setIsFavourite(e.target.checked)}
                        className="w-5 h-5 accent-black rounded"
                    />
                    <label htmlFor="favourite" className="text-sm font-semibold select-none cursor-pointer">
                        Mark as Favourite
                    </label>
                </div>

                <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Photo</label>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={e => setFile(e.target.files?.[0] || null)}
                        className="block w-full text-sm text-slate-500 mt-1 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-black file:text-white hover:file:opacity-80 transition cursor-pointer"
                        required
                    />
                </div>
            </div>

            <button
                disabled={loading}
                className="mt-2 w-full bg-black text-white py-4 rounded-xl font-black text-sm uppercase tracking-widest hover:shadow-lg disabled:bg-slate-300 transition-all active:scale-[0.98]"
            >
                {loading ? 'Processing...' : 'Save to Lab'}
            </button>
        </form>
    )
}

function InputLabel({ label, value, setter, placeholder }: InputLabelProps) {
    return (
        <div className="flex flex-col">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-1">{label}</label>
            <input
                type="text"
                value={value}
                onChange={e => setter(e.target.value)}
                placeholder={placeholder}
                className="w-full border-b border-slate-200 py-1 outline-none focus:border-black transition"
            />
        </div>
    )
}