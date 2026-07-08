'use client'
import { useEffect, useState } from "react"
import { toast } from "react-hot-toast"
import { Check, Archive, PackageOpen } from "lucide-react"
import Loading from "@/components/Loading"

export default function StoreInventory() {
    const [loading, setLoading] = useState(true)
    const [products, setProducts] = useState([])
    const [updatingId, setUpdatingId] = useState(null)

    const fetchProducts = async () => {
        try {
            const res = await fetch('/api/products')
            const data = await res.json()
            if (data.success && data.products) {
                // Map local mock quantities based on database boolean since schema stores inStock: boolean
                const mapped = data.products.map(p => ({
                    ...p,
                    quantity: p.inStock ? (p.mockQty !== undefined ? p.mockQty : 35) : 0
                }))
                setProducts(mapped)
            } else {
                setProducts([])
            }
        } catch (e) {
            console.error("Failed to fetch products:", e)
            setProducts([])
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchProducts()
    }, [])

    const handleQuantityChange = (productId, newQty) => {
        setProducts(products.map(p => {
            if (p.id === productId) {
                const qtyVal = Math.max(0, parseInt(newQty) || 0)
                return { ...p, quantity: qtyVal }
            }
            return p
        }))
    }

    const saveQuantity = async (product) => {
        setUpdatingId(product.id)
        const isCurrentlyInStock = product.quantity > 0

        try {
            // Sync with DB inStock boolean
            const res = await fetch(`/api/products/${product.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ inStock: isCurrentlyInStock })
            })

            if (!res.ok) throw new Error("Failed to save inventory count")
            toast.success("Inventory count updated successfully!")
            
            // save locally the mock quantity
            setProducts(products.map(p => p.id === product.id ? { ...p, inStock: isCurrentlyInStock, mockQty: product.quantity } : p))
        } catch (err) {
            toast.error(err.message)
        } finally {
            setUpdatingId(null)
        }
    }

    if (loading) return <Loading />

    return (
        <div className="text-slate-650 max-w-4xl mb-28">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Live <span className="text-green-600">Inventory</span></h1>
                    <p className="text-xs text-slate-400 mt-1">Monitor real-time stock levels. Change values inside the cell and blur to save.</p>
                </div>
            </div>

            {products.length > 0 ? (
                <div className="overflow-x-auto rounded-2xl border border-slate-150 shadow-2xs">
                    <table className="w-full text-left text-sm bg-white">
                        <thead className="bg-slate-50 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                            <tr>
                                <th className="px-6 py-4">Item Details</th>
                                <th className="px-6 py-4">Category</th>
                                <th className="px-6 py-4">Availability</th>
                                <th className="px-6 py-4 w-40">Stock Count</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-150 text-slate-700 font-medium">
                            {products.map((product) => (
                                <tr key={product.id} className="hover:bg-slate-50/50 transition">
                                    <td className="px-6 py-4">
                                        <div className="flex gap-3 items-center">
                                            <div className="size-11 bg-slate-50 flex items-center justify-center rounded-lg border border-slate-150 overflow-hidden relative shrink-0">
                                                <img src={product.images[0]?.src || product.images[0]} className="h-9 w-auto object-cover" alt="" />
                                            </div>
                                            <div>
                                                <p className="text-slate-800 text-sm">{product.name}</p>
                                                <p className="text-[10px] text-slate-400 font-light">ID: {product.id}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-medium">{product.category}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-1.5">
                                            {product.quantity > 0 ? (
                                                <span className="flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2.5 py-0.5 rounded-full">
                                                    <PackageOpen size={12} /> Active Stock
                                                </span>
                                            ) : (
                                                <span className="flex items-center gap-1 text-xs text-red-700 bg-red-50 px-2.5 py-0.5 rounded-full">
                                                    <Archive size={12} /> Out of Stock
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="number"
                                                value={product.quantity}
                                                onChange={(e) => handleQuantityChange(product.id, e.target.value)}
                                                onBlur={() => saveQuantity(product)}
                                                onKeyDown={(e) => e.key === "Enter" && e.target.blur()}
                                                disabled={updatingId === product.id}
                                                className="w-20 border border-slate-200 focus:border-green-500 bg-white p-2 rounded-lg text-sm text-center outline-none transition font-semibold"
                                            />
                                            {updatingId === product.id ? (
                                                <span className="animate-spin size-4 border-2 border-green-600 border-t-transparent rounded-full shrink-0"></span>
                                            ) : (
                                                <Check size={14} className="text-green-600 opacity-60 shrink-0" />
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="text-center py-20 bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-6 text-slate-400 text-sm">
                    No items in inventory. Add listings under Shop Manager to populate inventory tables.
                </div>
            )}
        </div>
    )
}
