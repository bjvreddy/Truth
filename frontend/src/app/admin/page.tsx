'use client'

import { useState, useEffect } from 'react'
import { BookOpen, Users, CreditCard, TrendingUp, Plus, ArrowRight, FileText, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { adminApi } from '@/lib/api'

export default function AdminDashboard() {
  const [data, setData] = useState<{ stats: any[], recentMagazines: any[] } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const result = await adminApi.getDashboardStats()
        setData(result)
      } catch (error) {
        console.error("Failed to load dashboard stats", error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const getIcon = (name: string) => {
    switch (name) {
      case 'Total Magazines': return BookOpen
      case 'Total Articles': return FileText
      case 'Active Subscribers': return Users
      case 'Monthly Revenue': return TrendingUp
      default: return BookOpen
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <Link
          href="/admin/magazines/new"
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          <Plus className="w-4 h-4" />
          Add Magazine
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
        </div>
      ) : data ? (
        <>
          {/* Stats Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {data.stats.map((stat: any) => {
              const Icon = getIcon(stat.name)
              return (
                <div key={stat.name} className="bg-white rounded-xl shadow p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-gray-500 text-sm">{stat.name}</span>
                    <Icon className="w-5 h-5 text-gray-400" />
                  </div>
                  <div className="text-3xl font-bold mb-1">{stat.value}</div>
                  <div className="text-sm text-green-600">{stat.change}</div>
                </div>
              )
            })}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Recent Magazines */}
            <div className="bg-white rounded-xl shadow">
              <div className="p-6 border-b flex items-center justify-between">
                <h2 className="font-semibold">Recent Magazines</h2>
                <Link href="/admin/magazines" className="text-sm text-primary-600 hover:underline flex items-center gap-1">
                  View All <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="divide-y">
                {data.recentMagazines.length > 0 ? (
                  data.recentMagazines.map((magazine: any) => (
                    <div key={magazine.id} className="p-4 flex items-center justify-between">
                      <div>
                        <div className="font-medium">{magazine.title}</div>
                        <div className="text-sm text-gray-500">{magazine.articles} articles</div>
                      </div>
                      <span className={`px-2 py-1 text-xs rounded capitalize ${
                        magazine.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {magazine.status}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center text-gray-500">No magazines found.</div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow h-fit">
              <div className="p-6 border-b">
                <h2 className="font-semibold">Quick Actions</h2>
              </div>
              <div className="p-6 grid grid-cols-2 gap-4">
                <Link
                  href="/admin/magazines/new"
                  className="flex flex-col items-center gap-2 p-4 border rounded-lg hover:bg-gray-50"
                >
                  <Plus className="w-8 h-8 text-primary-600" />
                  <span className="text-sm font-medium">Upload Magazine</span>
                </Link>
                <Link
                  href="/admin/magazines"
                  className="flex flex-col items-center gap-2 p-4 border rounded-lg hover:bg-gray-50"
                >
                  <BookOpen className="w-8 h-8 text-primary-600" />
                  <span className="text-sm font-medium">All Magazines</span>
                </Link>
                <Link
                  href="/admin/subscriptions"
                  className="flex flex-col items-center gap-2 p-4 border rounded-lg hover:bg-gray-50"
                >
                  <CreditCard className="w-8 h-8 text-primary-600" />
                  <span className="text-sm font-medium">Manage Subscriptions</span>
                </Link>
                <Link
                  href="/admin/categories"
                  className="flex flex-col items-center gap-2 p-4 border rounded-lg hover:bg-gray-50"
                >
                  <Users className="w-8 h-8 text-primary-600" />
                  <span className="text-sm font-medium">Categories</span>
                </Link>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="text-center text-red-500 py-20">Failed to load dashboard data.</div>
      )}
    </div>
  )
}
