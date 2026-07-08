'use client'

import { addToCart } from "@/lib/features/cart/cartSlice";
import { StarIcon, TagIcon, EarthIcon, CreditCardIcon, UserIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Image from "next/image";
import Counter from "./Counter";
import { useDispatch, useSelector } from "react-redux";

import toast from "react-hot-toast";

const ProductDetails = ({ product }) => {

    const productId = product.id;
    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '₹';

    const cart = useSelector(state => state.cart.cartItems);
    const dispatch = useDispatch();

    const router = useRouter()

    const [mainImage, setMainImage] = useState(product.images[0]);
    const [selectedVariant, setSelectedVariant] = useState(null);
    const [pincode, setPincode] = useState("");
    const [shippingEstimate, setShippingEstimate] = useState(null);

    const addToCartHandler = () => {
        dispatch(addToCart({ productId }))
    }

    const averageRating = product.rating.reduce((acc, item) => acc + item.rating, 0) / product.rating.length;
    
    // Parse variants if returned as string from DB
    const variantsList = typeof product.variants === "string" 
        ? JSON.parse(product.variants) 
        : product.variants || [];

    const displayPrice = product.price + (selectedVariant?.priceModifier || 0);
    const displayMrp = product.mrp + (selectedVariant?.priceModifier || 0);

    const checkShipping = () => {
        if (!pincode || pincode.length < 6) {
            toast.error("Please enter a valid 6-digit pincode.");
            return;
        }
        const inventory = product.store?.inventoryPincodes || [];
        const mainPincode = product.store?.registerPincode;
        
        if (inventory.includes(pincode) || mainPincode === pincode) {
            setShippingEstimate({ fee: 0, text: "Free express delivery in your area!" });
            toast.success("Free delivery available!");
        } else {
            setShippingEstimate({ fee: 99, text: "Serviceable! Standard shipping fee ₹99 applies." });
            toast.success("Serviceable by standard courier!");
        }
    }
    
    return (
        <div className="flex max-lg:flex-col gap-12">
            <div className="flex max-sm:flex-col-reverse gap-3">
                <div className="flex sm:flex-col gap-3">
                    {product.images.map((image, index) => (
                        <div key={index} onClick={() => setMainImage(product.images[index])} className="bg-slate-100 flex items-center justify-center size-26 rounded-lg group cursor-pointer">
                            <Image src={image} className="group-hover:scale-103 group-active:scale-95 transition" alt="" width={45} height={45} />
                        </div>
                    ))}
                </div>
                <div className="flex justify-center items-center h-100 sm:size-113 bg-slate-100 rounded-lg ">
                    <Image src={mainImage} alt="" width={250} height={250} />
                </div>
            </div>
            <div className="flex-1">
                <h1 className="text-3xl font-semibold text-slate-800">{product.name}</h1>
                <div className='flex items-center mt-2'>
                    {Array(5).fill('').map((_, index) => (
                        <StarIcon key={index} size={14} className='text-transparent mt-0.5' fill={averageRating >= index + 1 ? "#00C950" : "#D1D5DB"} />
                    ))}
                    <p className="text-sm ml-3 text-slate-500">{product.rating.length} Reviews</p>
                </div>
                
                {/* Variant dropdown */}
                {variantsList && variantsList.length > 0 && (
                    <div className="mt-5">
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Choice / Size Choice</label>
                        <select
                            onChange={(e) => {
                                const idx = e.target.value;
                                setSelectedVariant(idx !== "" ? variantsList[Number(idx)] : null);
                            }}
                            className="border border-slate-200 px-4 py-2 text-sm outline-none rounded-xl bg-white w-full max-w-xs font-semibold text-slate-700"
                        >
                            <option value="">Standard Option</option>
                            {variantsList.map((v, i) => (
                                <option key={i} value={i}>{v.value} (+{currency}{v.priceModifier})</option>
                            ))}
                        </select>
                    </div>
                )}

                <div className="flex items-start my-6 gap-3 text-2xl font-semibold text-slate-800">
                    <p> {currency}{displayPrice.toLocaleString()} </p>
                    <p className="text-xl text-slate-500 line-through">{currency}{displayMrp.toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-2 text-slate-500">
                    <TagIcon size={14} />
                    <p>Save {((displayMrp - displayPrice) / displayMrp * 100).toFixed(0)}% right now</p>
                </div>

                {/* Pincode Estimator */}
                <div className="mt-6 p-4 bg-slate-50 rounded-xl border border-slate-150 max-w-sm">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Check Delivery Pincode</p>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            placeholder="Enter 6-digit Pincode"
                            maxLength={6}
                            value={pincode}
                            onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                            className="flex-1 bg-white border border-slate-200 px-3 py-1.5 rounded-lg outline-none text-xs font-medium text-slate-700"
                        />
                        <button
                            type="button"
                            onClick={checkShipping}
                            className="bg-green-600 hover:bg-green-700 text-white text-xs px-4 py-1.5 rounded-lg font-semibold transition"
                        >
                            Verify
                        </button>
                    </div>
                    {shippingEstimate && (
                        <p className={`text-xs mt-2 font-semibold ${shippingEstimate.fee === 0 ? "text-green-700" : "text-slate-650"}`}>
                            {shippingEstimate.text}
                        </p>
                    )}
                </div>

                <div className="flex items-end gap-5 mt-10">
                    {
                        cart[productId] && (
                            <div className="flex flex-col gap-3">
                                <p className="text-lg text-slate-800 font-semibold">Quantity</p>
                                <Counter productId={productId} />
                            </div>
                        )
                    }
                    <button onClick={() => !cart[productId] ? addToCartHandler() : router.push('/cart')} className="bg-slate-800 text-white px-10 py-3 text-sm font-medium rounded hover:bg-slate-900 active:scale-95 transition">
                        {!cart[productId] ? 'Add to Cart' : 'View Cart'}
                    </button>
                </div>
                <hr className="border-gray-300 my-5" />
                <div className="flex flex-col gap-4 text-slate-500">
                    <p className="flex gap-3"> <EarthIcon className="text-slate-400" /> Free delivery in primary nursery zones </p>
                    <p className="flex gap-3"> <CreditCardIcon className="text-slate-400" /> 100% Secured Payment Gateway </p>
                    <p className="flex gap-3"> <UserIcon className="text-slate-400" /> Trusted by over 10,000 gardeners </p>
                </div>

            </div>
        </div>
    )
}

export default ProductDetails