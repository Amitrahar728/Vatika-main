'use client'
import { assets } from '@/assets/assets'
import { ArrowRightIcon, ChevronRightIcon } from 'lucide-react'
import Image from 'next/image'
import React from 'react'
import { useRouter } from 'next/navigation'
import CategoriesMarquee from './CategoriesMarquee'

const Hero = () => {
    const router = useRouter()
    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || '₹'

    return (
        <div className='mx-6'>
            <div className='flex max-xl:flex-col gap-8 max-w-7xl mx-auto my-10'>
                <div 
                    className='relative flex-1 flex flex-col border border-slate-100 rounded-3xl xl:min-h-100 group cursor-pointer overflow-hidden' 
                    onClick={() => router.push('/shop')}
                    style={{
                        backgroundImage: `linear-gradient(to right, rgba(15, 23, 42, 0.8), rgba(15, 23, 42, 0.3)), url('https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&q=80&w=1600')`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                    }}
                >
                    <div className='p-5 sm:p-16 z-10 text-white'>
                        <div className='inline-flex items-center gap-3 bg-white/10 backdrop-blur-xs text-green-300 pr-4 p-1 rounded-full text-xs sm:text-sm font-medium border border-white/10'>
                            <span className='bg-green-600 px-3 py-1 max-sm:ml-1 rounded-full text-white text-xs font-semibold'>OFFER</span> Free Shipping on Orders Above {currency}500! <ChevronRightIcon className='group-hover:ml-2 transition-all' size={16} />
                        </div>
                        <h2 className='text-3xl sm:text-5xl leading-[1.2] my-3 font-semibold text-white max-w-xs sm:max-w-md'>
                            Plants you'll love. Greener spaces you'll cherish.
                        </h2>
                        <div className='text-slate-200 text-sm font-medium mt-4 sm:mt-8'>
                            <p className='text-slate-300 font-light'>Premium saplings starting from</p>
                            <p className='text-3xl font-bold text-green-400'>{currency}99</p>
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); router.push('/shop'); }} className='bg-green-600 text-white text-sm py-2.5 px-7 sm:py-4 sm:px-10 mt-4 sm:mt-10 rounded-full hover:bg-green-700 hover:scale-103 active:scale-95 transition font-medium border border-green-500'>LEARN MORE</button>
                    </div>
                </div>
                <div className='flex flex-col md:flex-row xl:flex-col gap-5 w-full xl:max-w-sm text-sm text-slate-650 font-medium'>
                    <div onClick={() => router.push('/shop?category=PLANTS')} className='flex-1 flex items-center justify-between w-full bg-emerald-50 border border-emerald-100 rounded-3xl p-6 px-8 group cursor-pointer hover:shadow-sm transition'>
                        <div>
                            <p className='text-2xl font-bold text-slate-850'>Best Houseplants</p>
                            <p className='text-xs text-slate-500 font-light mt-1'>Indoor air purifiers & foliage</p>
                            <p className='flex items-center gap-1 mt-4 text-green-705 font-medium hover:text-green-800'>View more <ArrowRightIcon className='group-hover:ml-2 transition-all' size={18} /> </p>
                        </div>
                    </div>
                    <div onClick={() => router.push('/shop?category=SEEDS&sort=discount')} className='flex-1 flex items-center justify-between w-full bg-amber-50 border border-amber-100 rounded-3xl p-6 px-8 group cursor-pointer hover:shadow-sm transition'>
                        <div>
                            <p className='text-2xl font-bold text-slate-850'>Deals & Seeds</p>
                            <p className='text-xs text-slate-500 font-light mt-1'>Vegetables, herbs & flowers</p>
                            <p className='flex items-center gap-1 mt-4 text-amber-705 font-medium hover:text-amber-800'>View more <ArrowRightIcon className='group-hover:ml-2 transition-all' size={18} /> </p>
                        </div>
                    </div>
                </div>
            </div>
            <CategoriesMarquee />
        </div>
    )
}

export default Hero