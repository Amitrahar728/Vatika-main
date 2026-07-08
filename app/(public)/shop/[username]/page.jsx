'use client'
import ProductCard from "@/components/ProductCard"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { MailIcon, MapPinIcon, PhoneIcon } from "lucide-react"
import Loading from "@/components/Loading"
import Image from "next/image"

export default function StoreShop() {
    const { username } = useParams()
    const router = useRouter()
    const [products, setProducts] = useState([])
    const [storeInfo, setStoreInfo] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    const fetchStoreData = async () => {
        try {
            // Fetch Store details
            const storeRes = await fetch(`/api/stores/${username}`)
            const storeData = await storeRes.json()
            if (!storeRes.ok || !storeData.success) {
                throw new Error(storeData.error || "Nursery not found")
            }
            setStoreInfo(storeData.store)

            // Fetch Store products
            const prodRes = await fetch(`/api/products?storeUsername=${username}`)
            const prodData = await prodRes.json()
            if (prodData.success) {
                setProducts(prodData.products)
            }
        } catch (e) {
            console.error(e)
            setError(e.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (username) {
            fetchStoreData()
        }
    }, [username])

    if (loading) return <Loading />

    if (error) {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center text-slate-500 gap-4 text-center px-6">
                <h1 className="text-2xl font-bold text-slate-800">Oops! Nursery Profile Not Found</h1>
                <p className="text-sm text-slate-400 max-w-sm">The nursery store you are looking for does not exist or has been suspended by the platform administrator.</p>
                <button onClick={() => router.push('/')} className="px-6 py-2.5 bg-green-600 text-white rounded-full text-sm font-semibold transition mt-2 hover:bg-green-700">Go Back Home</button>
            </div>
        )
    }

    return (
        <div className="min-h-[70vh] mx-6">
            {/* Store Info Banner */}
            {storeInfo && (
                <div className="max-w-7xl mx-auto bg-slate-50 rounded-3xl border border-slate-200 p-6 md:p-10 mt-6 flex flex-col md:flex-row items-center gap-8 shadow-2xs hover:border-green-150 transition">
                    <div className="size-32 sm:size-38 bg-white flex items-center justify-center border border-slate-200 rounded-2xl overflow-hidden shrink-0 shadow-2xs relative">
                        <img
                            src={storeInfo.logo || "https://images.unsplash.com/photo-1463936575829-25148e1db1b8?auto=format&fit=crop&q=80&w=400"}
                            alt={storeInfo.name}
                            className="size-full object-cover p-2"
                        />
                    </div>
                    <div className="text-center md:text-left space-y-3">
                        <h1 className="text-3xl font-extrabold text-slate-800">{storeInfo.name}</h1>
                        <p className="text-sm text-slate-500 max-w-lg leading-relaxed">{storeInfo.description}</p>
                        <div className="flex flex-wrap gap-4 justify-center md:justify-start text-xs font-semibold text-slate-400 pt-2">
                            <div className="flex items-center gap-1.5">
                                <MapPinIcon size={14} className="text-green-600" />
                                <span>{storeInfo.address} ({storeInfo.registerPincode})</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <MailIcon size={14} className="text-green-600" />
                                <span>{storeInfo.email}</span>
                            </div>
                            {storeInfo.contact && (
                                <div className="flex items-center gap-1.5">
                                    <PhoneIcon size={14} className="text-green-600" />
                                    <span>{storeInfo.contact}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Products */}
            <div className="max-w-7xl mx-auto mb-40">
                <h2 className="text-2xl font-bold text-slate-800 mt-12">Nursery <span className="text-green-600">Listings</span></h2>
                {products.length > 0 ? (
                    <div className="mt-8 grid grid-cols-2 sm:flex flex-wrap gap-6 xl:gap-12">
                        {products.map((product) => <ProductCard key={product.id} product={product} />)}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-slate-50 rounded-3xl border border-slate-200 mt-6 p-6 text-slate-400 text-sm">
                        No active botanical listings found for this nursery. Check back later!
                    </div>
                )}
            </div>
        </div>
    )
}