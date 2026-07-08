'use client'
import { useEffect, useState } from "react"
import { toast } from "react-hot-toast"
import { Trash2, Edit, Plus, X, Eye, EyeOff } from "lucide-react"
import Image from "next/image"
import Loading from "@/components/Loading"

export default function StoreManageProducts() {
    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '₹'

    const [loading, setLoading] = useState(true)
    const [products, setProducts] = useState([])
    const [activeTab, setActiveTab] = useState("SAPPLINGS") // SAPPLINGS, SEEDS, ACCESSORIES, EQUIPMENTS

    // Modal state
    const [isAddModalOpen, setIsAddModalOpen] = useState(false)
    const [isEditModalOpen, setIsEditModalOpen] = useState(false)
    const [currentProduct, setCurrentProduct] = useState(null)

    // Form inputs
    const [name, setName] = useState("")
    const [description, setDescription] = useState("")
    const [mrp, setMrp] = useState(0)
    const [price, setPrice] = useState(0)
    const [imageUrl, setImageUrl] = useState("")

    const fetchProducts = async () => {
        try {
            const res = await fetch('/api/products')
            const data = await res.json()
            if (data.success && data.products) {
                setProducts(data.products)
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

    const handleAddProduct = async (e) => {
        e.preventDefault()
        const images = imageUrl ? [imageUrl] : ["https://images.unsplash.com/photo-1463936575829-25148e1db1b8?auto=format&fit=crop&q=80&w=400"]
        const payload = {
            name,
            description,
            mrp: Number(mrp),
            price: Number(price),
            images,
            category: activeTab,
            variants: []
        }

        try {
            const res = await fetch("/api/products", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            })

            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Failed to create product")

            toast.success("Product listed successfully!")
            setIsAddModalOpen(false)
            fetchProducts()
        } catch (err) {
            toast.error(err.message)
        }
    }

    const handleUpdateProduct = async (e) => {
        e.preventDefault()
        const images = imageUrl ? [imageUrl] : currentProduct.images
        const payload = {
            name,
            description,
            mrp: Number(mrp),
            price: Number(price),
            images,
            category: activeTab
        }

        try {
            const res = await fetch(`/api/products/${currentProduct.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            })

            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Failed to update product")

            toast.success("Product details updated!")
            setIsEditModalOpen(false)
            fetchProducts()
        } catch (err) {
            toast.error(err.message)
        }
    }

    const handleDeleteProduct = async (productId) => {
        if (!confirm("Are you sure you want to delete this listing?")) return

        try {
            const res = await fetch(`/api/products/${productId}`, { method: "DELETE" })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Failed to delete product")

            toast.success("Product deleted successfully")
            fetchProducts()
        } catch (err) {
            toast.error(err.message)
        }
    }

    const toggleStock = async (product) => {
        const nextStock = !product.inStock
        try {
            const res = await fetch(`/api/products/${product.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ inStock: nextStock })
            })

            if (!res.ok) throw new Error("Failed to toggle availability")
            toast.success(nextStock ? "Published to store!" : "Removed from public store!")
            fetchProducts()
        } catch (err) {
            toast.error(err.message)
        }
    }

    const openAddModal = () => {
        setName("")
        setDescription("")
        setMrp(0)
        setPrice(0)
        setImageUrl("")
        setIsAddModalOpen(true)
    }

    const openEditModal = (product) => {
        setCurrentProduct(product)
        setName(product.name)
        setDescription(product.description)
        setMrp(product.mrp)
        setPrice(product.price)
        setImageUrl(product.images[0] || "")
        setIsEditModalOpen(true)
    }

    // Map categories to user-friendly tabs
    const tabs = [
        { key: "SAPPLINGS", label: "Saplings & Plants" },
        { key: "SEEDS", label: "Seeds" },
        { key: "ACCESSORIES", label: "Accessories" },
        { key: "EQUIPMENTS", label: "Equipments" }
    ]

    // Category filter: Group PLANTS and SAPPLINGS under "SAPPLINGS" tab
    const tabProducts = products.filter(product => {
        const cat = product.category.toUpperCase()
        if (activeTab === "SAPPLINGS") {
            return cat === "SAPPLINGS" || cat === "PLANTS" || cat === "DECORATION"
        }
        return cat === activeTab
    })

    if (loading) return <Loading />

    return (
        <div className="text-slate-655 max-w-5xl mb-28">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Shop <span className="text-green-600">Manager</span></h1>
                    <p className="text-xs text-slate-400 mt-1">Manage listings, edit details, and toggle product publication statuses.</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={openAddModal}
                        className="flex items-center gap-1 bg-green-655 hover:bg-green-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition"
                    >
                        <Plus size={16} /> Add Product
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-200 mb-6 gap-2 overflow-x-auto no-scrollbar">
                {tabs.map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={`px-4 py-2 text-sm font-semibold border-b-2 transition whitespace-nowrap ${activeTab === tab.key ? "border-green-600 text-green-700" : "border-transparent text-slate-400 hover:text-slate-600"}`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Product Table */}
            {tabProducts.length > 0 ? (
                <div className="overflow-x-auto rounded-2xl border border-slate-150 shadow-2xs">
                    <table className="w-full text-left text-sm bg-white">
                        <thead className="bg-slate-50 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                            <tr>
                                <th className="px-5 py-4">Product</th>
                                <th className="px-5 py-4 hidden md:table-cell">MRP</th>
                                <th className="px-5 py-4">Price</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-150 text-slate-700 font-medium">
                            {tabProducts.map((product) => (
                                <tr key={product.id} className="hover:bg-slate-50/50 transition">
                                    <td className="px-5 py-4">
                                        <div className="flex gap-3 items-center">
                                            <div className="size-11 bg-slate-50 flex items-center justify-center rounded-lg border border-slate-150 overflow-hidden relative shrink-0">
                                                <img src={product.images[0]?.src || product.images[0]} className="h-9 w-auto object-cover" alt="" />
                                            </div>
                                            <div>
                                                <p className="text-slate-800 text-sm">{product.name}</p>
                                                <p className="text-[10px] text-slate-400 truncate max-w-xs font-light">{product.description}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-5 py-4 hidden md:table-cell text-slate-400 line-through">{currency}{product.mrp}</td>
                                    <td className="px-5 py-4 text-slate-800 font-semibold">{currency}{product.price}</td>
                                    <td className="px-5 py-4">
                                        <button
                                            onClick={() => toggleStock(product)}
                                            className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border transition ${product.inStock ? "bg-green-50 text-green-700 border-green-200" : "bg-slate-50 text-slate-400 border-slate-200"}`}
                                        >
                                            {product.inStock ? <Eye size={12} /> : <EyeOff size={12} />}
                                            {product.inStock ? "Published" : "Hidden"}
                                        </button>
                                    </td>
                                    <td className="px-5 py-4 text-center">
                                        <div className="flex justify-center items-center gap-1.5">
                                            <button
                                                onClick={() => openEditModal(product)}
                                                className="text-slate-505 hover:text-green-700 hover:bg-slate-100 p-2 rounded-lg transition"
                                                title="Edit"
                                            >
                                                <Edit size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteProduct(product.id)}
                                                className="text-red-505 hover:text-red-800 hover:bg-red-50 p-2 rounded-lg transition"
                                                title="Delete"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="text-center py-20 bg-slate-50 rounded-2xl border border-dashed border-slate-200 p-6 text-slate-400 text-sm">
                    No listings found under this category. Add a listing to get started!
                </div>
            )}

            {/* Modal: Add Product */}
            {isAddModalOpen && (
                <div className="fixed inset-0 bg-black/55 backdrop-blur-xs flex items-center justify-center p-6 z-50">
                  <div className="bg-white rounded-2xl max-w-md w-full p-6 relative shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-bold text-slate-800">Add Product Entry</h3>
                      <button onClick={() => setIsAddModalOpen(false)} className="text-slate-450 hover:text-slate-600"><X size={20} /></button>
                    </div>
                    
                    <form onSubmit={handleAddProduct} className="space-y-4 text-xs text-slate-650">
                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Product Name</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Organic Basil Seeds"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full p-2.5 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm font-medium"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Description</label>
                        <textarea
                          required
                          placeholder="Product features, growth cycle, watering guidelines..."
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          rows={4}
                          className="w-full p-2.5 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm resize-none font-medium"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-slate-700 font-semibold mb-1">Actual Price (MRP)</label>
                          <input
                            type="number"
                            required
                            placeholder="e.g. 199"
                            value={mrp}
                            onChange={(e) => setMrp(e.target.value)}
                            className="w-full p-2.5 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm font-medium"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-700 font-semibold mb-1">Offer Price</label>
                          <input
                            type="number"
                            required
                            placeholder="e.g. 99"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            className="w-full p-2.5 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm font-medium"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Product Image URL</label>
                        <input
                          type="text"
                          placeholder="Paste an Unsplash or image link"
                          value={imageUrl}
                          onChange={(e) => setImageUrl(e.target.value)}
                          className="w-full p-2.5 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm font-medium"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-green-600 text-white font-semibold py-3 rounded-lg hover:bg-green-700 transition text-sm mt-2"
                      >
                        Publish Listing
                      </button>
                    </form>
                  </div>
                </div>
            )}

            {/* Modal: Edit Product */}
            {isEditModalOpen && (
                <div className="fixed inset-0 bg-black/55 backdrop-blur-xs flex items-center justify-center p-6 z-50">
                  <div className="bg-white rounded-2xl max-w-md w-full p-6 relative shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-bold text-slate-800">Edit Product Listing</h3>
                      <button onClick={() => setIsEditModalOpen(false)} className="text-slate-450 hover:text-slate-600"><X size={20} /></button>
                    </div>
                    
                    <form onSubmit={handleUpdateProduct} className="space-y-4 text-xs text-slate-650">
                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Product Name</label>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full p-2.5 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm font-medium"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Description</label>
                        <textarea
                          required
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          rows={4}
                          className="w-full p-2.5 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm resize-none font-medium"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-slate-700 font-semibold mb-1">Actual Price (MRP)</label>
                          <input
                            type="number"
                            required
                            value={mrp}
                            onChange={(e) => setMrp(e.target.value)}
                            className="w-full p-2.5 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm font-medium"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-700 font-semibold mb-1">Offer Price</label>
                          <input
                            type="number"
                            required
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            className="w-full p-2.5 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm font-medium"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Product Image URL</label>
                        <input
                          type="text"
                          value={imageUrl}
                          onChange={(e) => setImageUrl(e.target.value)}
                          className="w-full p-2.5 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm font-medium"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-green-600 text-white font-semibold py-3 rounded-lg hover:bg-green-700 transition text-sm mt-2"
                      >
                        Save Changes
                      </button>
                    </form>
                  </div>
                </div>
            )}
        </div>
    )
}