'use client'
import React, { useState } from 'react'
import { toast } from 'react-hot-toast'
import { Mail, MessageSquare, Send, User, CheckCircle2 } from 'lucide-react'

export default function ContactPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/support/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to submit report')

      toast.success('Your feedback report has been saved!')
      setSubmitted(true)
      setName('')
      setEmail('')
      setMessage('')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen text-slate-700 py-12 px-6">
      <div className="max-w-2xl mx-auto space-y-8">
        
        {/* Title */}
        <div className="text-center">
          <span className="text-green-600 font-bold text-xs uppercase tracking-widest bg-green-50 px-3 py-1 rounded-full">Support & Feedback</span>
          <h1 className="text-4xl font-extrabold text-slate-800 mt-3">Contact <span className="text-green-600">Vatika Support</span></h1>
          <p className="text-slate-400 text-sm mt-2 max-w-md mx-auto leading-relaxed">
            Report bugs, suggest catalogue items, or file complaints. Our administrative team will inspect all tickets.
          </p>
        </div>

        {submitted ? (
          <div className="bg-green-50/50 border border-green-150 rounded-3xl p-8 text-center space-y-4">
            <CheckCircle2 className="text-green-600 size-12 mx-auto" />
            <h3 className="text-xl font-bold text-slate-800">Feedback Logged Successfully!</h3>
            <p className="text-sm text-slate-500 max-w-sm mx-auto">
              Thank you for reporting. Your ticket has been persisted directly to our Postgres database. The platform administrator will review it shortly.
            </p>
            <button
              onClick={() => setSubmitted(false)}
              className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-full text-sm font-semibold transition mt-2"
            >
              Log Another Ticket
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-5 text-sm text-slate-750 font-medium">
            <div>
              <label className="block text-slate-700 font-semibold mb-1.5 flex items-center gap-1.5"><User size={16} className="text-slate-400" /> Full Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Rahul Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-3 outline-none border border-slate-200 focus:border-green-500 rounded-xl text-sm transition"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1.5 flex items-center gap-1.5"><Mail size={16} className="text-slate-400" /> Email Address</label>
              <input
                type="email"
                required
                placeholder="Rahul@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 outline-none border border-slate-200 focus:border-green-500 rounded-xl text-sm transition"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1.5 flex items-center gap-1.5"><MessageSquare size={16} className="text-slate-400" /> Message / Report Details</label>
              <textarea
                required
                placeholder="Describe your issue, bug, or general feedback in detail..."
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-3 outline-none border border-slate-200 focus:border-green-500 rounded-xl text-sm resize-none transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-green-650 hover:bg-green-700 text-white font-semibold py-3.5 rounded-xl transition hover:shadow-xs active:scale-98 disabled:opacity-50 text-sm"
            >
              <Send size={16} />
              {loading ? 'Submitting ticket...' : 'Submit Feedback Report'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
