'use client'
import React, { useEffect, useState } from 'react'
import Loading from "@/components/Loading"
import toast from 'react-hot-toast'
import { Trash2, MessageSquare, Mail, Calendar, CheckCircle2 } from 'lucide-react'

export default function AdminReports() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchReports = async () => {
    try {
      const res = await fetch('/api/support/reports')
      const data = await res.json()
      if (data.success && data.reports) {
        setReports(data.reports)
      } else {
        setReports([])
      }
    } catch (e) {
      console.error(e)
      setReports([])
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (reportId) => {
    if (!confirm("Are you sure you want to mark this report as resolved and delete it?")) return
    try {
      const res = await fetch(`/api/support/reports/${reportId}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to delete report")

      toast.success("Feedback report marked as resolved")
      fetchReports()
    } catch (err) {
      toast.error(err.message)
    }
  }

  useEffect(() => {
    fetchReports()
  }, [])

  if (loading) return <Loading />

  return (
    <div className="text-slate-650 max-w-4xl mb-28">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">User <span className="text-green-600">Feedback Reports</span></h1>
        <p className="text-xs text-slate-400 mt-1">Review feedback, bug complaints, and portal support requests submitted by end-users.</p>
      </div>

      {reports.length > 0 ? (
        <div className="space-y-4">
          {reports.map((report) => (
            <div key={report.id} className="bg-white border border-slate-150 rounded-2xl p-5 shadow-2xs flex justify-between items-start gap-4 hover:border-green-150 transition">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-bold text-slate-800 text-sm">{report.name}</span>
                  <span className="flex items-center gap-1 text-[11px] text-slate-400 font-light">
                    <Mail size={12} /> {report.email}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] text-slate-400 font-light">
                    <Calendar size={12} /> {new Date(report.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-light leading-relaxed whitespace-pre-wrap">{report.message}</p>
              </div>
              <button
                onClick={() => handleDelete(report.id)}
                className="text-red-500 hover:text-red-800 hover:bg-red-50 p-2.5 rounded-lg transition shrink-0"
                title="Mark as resolved"
              >
                <CheckCircle2 size={18} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-slate-50 border border-slate-200 rounded-2xl p-6 text-slate-450 text-sm">
          No feedback reports have been submitted. All systems running cleanly!
        </div>
      )}
    </div>
  )
}
