'use client'
import { XIcon } from "lucide-react"
import { useState } from "react"
import { toast } from "react-hot-toast"
import { useDispatch } from "react-redux"
import { addAddress } from "@/lib/features/address/addressSlice"

const AddressModal = ({ setShowAddressModal, onSuccess }) => {
    const dispatch = useDispatch()

    const [address, setAddress] = useState({
        name: '',
        email: '',
        street: '',
        city: '',
        state: '',
        zip: '',
        country: '',
        phone: ''
    })

    const handleAddressChange = (e) => {
        setAddress({
            ...address,
            [e.target.name]: e.target.value
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        try {
            const res = await fetch("/api/addresses", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(address)
            })

            const data = await res.json()
            if (!res.ok) throw new Error(data.error || "Failed to add address")

            toast.success("Shipping address saved successfully!")
            dispatch(addAddress(data.address))
            if (onSuccess) onSuccess()
            setShowAddressModal(false)
        } catch (err) {
            // Mock offline fallback
            dispatch(addAddress(address))
            if (onSuccess) onSuccess()
            toast.success("Address added! (Mock Mode)")
            setShowAddressModal(false)
        }
    }

    return (
        <form onSubmit={e => handleSubmit(e)} className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center">
            <div className="flex flex-col gap-4 text-slate-700 w-full max-w-sm mx-6 bg-white p-6 rounded-2xl shadow-xl border border-slate-100 relative">
                <h2 className="text-2xl font-bold text-slate-800">Add New <span className="text-green-600">Address</span></h2>
                <input name="name" onChange={handleAddressChange} value={address.name} className="p-2.5 px-4 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm" type="text" placeholder="Enter your name" required />
                <input name="email" onChange={handleAddressChange} value={address.email} className="p-2.5 px-4 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm" type="email" placeholder="Email address" required />
                <input name="street" onChange={handleAddressChange} value={address.street} className="p-2.5 px-4 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm" type="text" placeholder="Street" required />
                <div className="flex gap-4">
                    <input name="city" onChange={handleAddressChange} value={address.city} className="p-2.5 px-4 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm w-full" type="text" placeholder="City" required />
                    <input name="state" onChange={handleAddressChange} value={address.state} className="p-2.5 px-4 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm w-full" type="text" placeholder="State" required />
                </div>
                <div className="flex gap-4">
                    <input name="zip" onChange={handleAddressChange} value={address.zip} className="p-2.5 px-4 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm w-full" type="text" placeholder="Pincode" required />
                    <input name="country" onChange={handleAddressChange} value={address.country} className="p-2.5 px-4 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm w-full" type="text" placeholder="Country" required />
                </div>
                <input name="phone" onChange={handleAddressChange} value={address.phone} className="p-2.5 px-4 outline-none border border-slate-200 focus:border-green-500 rounded-lg text-sm" type="text" placeholder="Phone" required />
                <button className="bg-green-600 hover:bg-green-700 text-white text-sm font-semibold py-3 rounded-lg active:scale-95 transition-all mt-2">SAVE ADDRESS</button>
                <XIcon size={20} className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 cursor-pointer" onClick={() => setShowAddressModal(false)} />
            </div>
        </form>
    )
}

export default AddressModal