'use client'
import StoreInfo from "@/components/admin/StoreInfo"
import Loading from "@/components/Loading"
import { useEffect, useState } from "react"
import toast from "react-hot-toast"
import { Eye, EyeOff } from "lucide-react"

export default function AdminStores() {
    const [stores, setStores] = useState([])
    const [loading, setLoading] = useState(true)

    const fetchStores = async () => {
        try {
            const res = await fetch('/api/admin/stores')
            const data = await res.json()
            if (data.success && data.stores) {
                // Filter only approved/rejected stores for active management
                setStores(data.stores.filter(s => s.status !== 'pending'))
            } else {
                setStores([])
            }
        } catch (e) {
            console.error("Failed to load stores:", e)
            setStores([])
        } finally {
            setLoading(false)
        }
    }

    const toggleIsActive = async (storeId, currentActive) => {
        const nextActive = !currentActive
        try {
            const res = await fetch(`/api/admin/stores/${storeId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ isActive: nextActive })
            })

            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Failed to update nursery status")

            toast.success(`Nursery is now ${nextActive ? 'Active' : 'Suspended'}!`)
            fetchStores()
        } catch (err) {
            toast.error(err.message)
        }
    }

    useEffect(() => {
        fetchStores()
    }, [])

    return !loading ? (
        <div className="text-slate-655 max-w-4xl mb-28">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Approved <span className="text-green-600">Nurseries</span></h1>
                    <p className="text-xs text-slate-400 mt-1">Manage platform visibility and suspend/activate approved nurseries.</p>
                </div>
            </div>

            {stores.length ? (
                <div className="flex flex-col gap-5 mt-4">
                    {stores.map((store) => (
                        <div key={store.id} className="bg-white border border-slate-150 rounded-2xl p-6 flex flex-col md:flex-row justify-between md:items-center gap-4 shadow-2xs hover:border-green-150 transition" >
                            {/* Store Info */}
                            <div className="flex-1">
                                <StoreInfo store={store} />
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-3 shrink-0 bg-slate-50 border border-slate-150 px-4 py-2.5 rounded-xl text-xs font-semibold">
                                <span className={`flex items-center gap-1 font-bold ${store.isActive ? "text-green-700" : "text-red-700"}`}>
                                    {store.isActive ? <Eye size={14} /> : <EyeOff size={14} />}
                                    {store.isActive ? "Visible" : "Suspended"}
                                </span>
                                <label className="relative inline-flex items-center cursor-pointer text-gray-900 ml-1">
                                    <input type="checkbox" className="sr-only peer" onChange={() => toggleIsActive(store.id, store.isActive)} checked={store.isActive} />
                                    <div className="w-9 h-5 bg-slate-200 rounded-full peer peer-checked:bg-green-600 transition-colors duration-200"></div>
                                    <span className="dot absolute left-1 top-1 w-3 h-3 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-4"></span>
                                </label>
                            </div>
                        </div>
                    ))}

                </div>
            ) : (
                <div className="text-center py-20 bg-slate-50 border border-slate-200 p-6 text-slate-400 text-sm rounded-2xl">
                    No approved nurseries found. Approve a nursery request to list them here.
                </div>
            )
            }
        </div>
    ) : <Loading />
}