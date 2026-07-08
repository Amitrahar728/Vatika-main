'use client'
import React from 'react'
import Image from 'next/image'
import { CheckCircle2, Sprout, ShieldAlert, Award } from 'lucide-react'

export default function AboutPage() {
  return (
    <div className="min-h-screen text-slate-700 py-12 px-6">
      <div className="max-w-4xl mx-auto space-y-12">
        {/* Title */}
        <div className="text-center">
          <span className="text-green-600 font-bold text-xs uppercase tracking-widest bg-green-50 px-3 py-1 rounded-full">Our Story</span>
          <h1 className="text-4xl font-extrabold text-slate-800 mt-3">About <span className="text-green-600">Vatika Nursery</span></h1>
          <p className="text-slate-400 text-sm mt-2 max-w-xl mx-auto leading-relaxed">
            Pioneering premium botanical supply chains to connect organic breeders and urban gardeners across India.
          </p>
        </div>

        {/* Hero banner */}
        <div className="relative h-72 sm:h-96 rounded-3xl overflow-hidden border border-slate-100 shadow-sm bg-slate-50">
          <img
            src="https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&q=80&w=1200"
            className="w-full h-full object-cover brightness-95"
            alt="Lush green botanical greenhouse"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent flex items-end p-8">
            <p className="text-white text-lg sm:text-2xl font-bold leading-tight max-w-lg">
              "Bringing nature closer to your home, one healthy root at a time."
            </p>
          </div>
        </div>

        {/* Brand Mission & Values */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-800">Our Horticultural Mission</h2>
            <p className="text-slate-500 text-sm leading-relaxed">
              At Vatika, we bridge the gap between traditional nursery growers and plant enthusiasts. Our multi-tenant registry allows local nursery owners to list verified saplings, organic seeds, and custom potting mixes directly to consumers and businesses.
            </p>
            <p className="text-slate-500 text-sm leading-relaxed">
              Every sapling is nurtured with organic fertilizers, verified for root integrity, and packaged in eco-friendly pots to survive transit with minimal stress.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200/60 p-6 rounded-2xl space-y-4">
            <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Why Gardeners Choose Vatika</h3>
            <div className="space-y-3 text-slate-600 text-xs">
              <div className="flex gap-3 items-start">
                <Sprout className="text-green-600 shrink-0" size={16} />
                <p><strong>Direct From Growers:</strong> Every plant is sourced directly from approved horticultural stores, ensuring fresh collections instead of stale warehouse stocks.</p>
              </div>
              <div className="flex gap-3 items-start">
                <CheckCircle2 className="text-green-600 shrink-0" size={16} />
                <p><strong>Transit Safe Packaging:</strong> Specially ventilated, double-corrugated botanical packages preserve moisture and prevent root trauma during courier shipping.</p>
              </div>
              <div className="flex gap-3 items-start">
                <Award className="text-green-600 shrink-0" size={16} />
                <p><strong>Pincode Verification:</strong> Dynamic delivery checks verify transit timelines to guarantee delicate foliage is only shipped to serviceable zones.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
