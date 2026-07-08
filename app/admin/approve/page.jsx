'use client'
import StoreInfo from "@/components/admin/StoreInfo"
import Loading from "@/components/Loading"
import { useEffect, useState } from "react"
import toast from "react-hot-toast"
import { CheckCircle, XCircle } from "lucide-react"

export default function AdminApprove() {
    const [stores, setStores] = useState([])
    const [loading, setLoading] = useState(true)

    const fetchStores = async () => {
        try {
            const res = await fetch('/api/admin/stores')
            const data = await res.json()
            if (data.success && data.stores) {
                // Filter only pending stores
                setStores(data.stores.filter(s => s.status === 'pending'))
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

    const handleApprove = async ({ storeId, status }) => {
        try {
            const res = await fetch(`/api/admin/stores/${storeId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status })
            })

            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Failed to update nursery status")

            toast.success(`Nursery application is ${status === 'approved' ? 'Approved' : 'Rejected'}!`)
            fetchStores()
        } catch (err) {
            toast.error(err.message)
        }
    }

    useEffect(() => {
        fetchStores()
    }, [])

    if (loading) return <Loading />

    return (
        <div className="text-slate-650 max-w-4xl mb-28">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Approve <span className="text-green-600">Nurseries</span></h1>
                    <p className="text-xs text-slate-400 mt-1">Review new nursery seller registration requests and verify operational PIN codes.</p>
                </div>
            </div>

            {stores.length ? (
                <div className="flex flex-col gap-5 mt-4">
                    {stores.map((store) => (
                        <div key={store.id} className="bg-white border border-slate-150 rounded-2xl p-6 flex flex-col md:flex-row justify-between md:items-center gap-5 shadow-2xs hover:border-green-155 transition" >
                            {/* Store Info */}
                            <div className="flex-1">
                                <StoreInfo store={store} />
                                <div className="mt-3 bg-slate-50 border border-slate-150 p-3 rounded-xl max-w-fit flex flex-wrap gap-2 text-xs font-semibold text-slate-500">
                                    <span>Operating Zone PINs:</span>
                                    {store.inventoryPincodes && store.inventoryPincodes.length > 0 ? (
                                        store.inventoryPincodes.map((pin, i) => (
                                            <span key={i} className="bg-green-100 text-green-700 px-2 py-0.5 rounded font-bold">{pin}</span>
                                        ))
                                    ) : (
                                        <span className="text-slate-400">All zones serviceable</span>
                                    )}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2 shrink-0">
                                <button
                                    onClick={() => handleApprove({ storeId: store.id, status: 'approved' })}
                                    className="flex items-center gap-1 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 text-sm font-semibold transition hover:shadow-xs active:scale-98"
                                >
                                    <CheckCircle size={16} /> Approve
                                </button>
                                <button
                                    onClick={() => handleApprove({ storeId: store.id, status: 'rejected' })}
                                    className="flex items-center gap-1 px-4 py-2 bg-slate-200 text-slate-700 rounded-xl hover:bg-slate-300 text-sm font-semibold transition active:scale-98"
                                >
                                    <XCircle size={16} /> Reject
                                </button>
                            </div>
                        </div>
                    ))}

                </div>
            ) : (
                <div className="text-center py-20 bg-slate-50 border border-slate-200 rounded-2xl p-6 text-slate-400 text-sm">
                    No pending nursery registration requests found.
                </div>
            )}
        </div>
    )
}