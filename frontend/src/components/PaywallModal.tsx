'use client'

import { useState } from 'react'
import { X, Lock, CreditCard, Check } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import Link from 'next/link'

interface PaywallModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  articleTitle?: string
  remainingQuota?: number
}

export default function PaywallModal({
  isOpen,
  onClose,
  title = 'Subscription Required',
  articleTitle,
  remainingQuota
}: PaywallModalProps) {
  const { isAuthenticated } = useAuth()
  const [loading, setLoading] = useState(false)

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full mx-4 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <Lock className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">{title}</h2>
              {articleTitle && (
                <p className="text-sm text-white/80 line-clamp-1">{articleTitle}</p>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {remainingQuota !== undefined && remainingQuota <= 3 && remainingQuota > 0 && (
            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                <strong>Quick reminder:</strong> You have{' '}
                <span className="font-bold">{remainingQuota}</span> free article
                {remainingQuota === 1 ? '' : 's'} remaining this month.
              </p>
            </div>
          )}

          <div className="mb-6">
            <p className="text-gray-600 mb-4">
              {isAuthenticated
                ? 'Upgrade your plan to access premium content and remove reading limits.'
                : 'Sign in or create an account to start reading. Free accounts get limited access.'}
            </p>

            <div className="space-y-3">
              {!isAuthenticated && (
                <>
                  <Link
                    href="/login"
                    className="block w-full py-3 px-4 bg-primary-600 text-white text-center rounded-lg font-medium hover:bg-primary-700 transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    className="block w-full py-3 px-4 border border-primary-600 text-primary-600 text-center rounded-lg font-medium hover:bg-primary-50 transition-colors"
                  >
                    Create Free Account
                  </Link>
                </>
              )}

              <Link
                href="/plans"
                className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-gradient-to-r from-primary-600 to-primary-700 text-white text-center rounded-lg font-semibold hover:opacity-90 transition-opacity"
                onClick={onClose}
              >
                <CreditCard className="w-4 h-4" />
                View Subscription Plans
              </Link>
            </div>
          </div>

          {/* Benefits */}
          <div className="border-t pt-6">
            <h3 className="font-semibold text-gray-900 mb-3">With a subscription:</h3>
            <ul className="space-y-2">
              {[
                'Unlimited article access',
                'Ad-free reading experience',
                'Audio narration available',
                'Download for offline reading',
                'Early access to new issues'
              ].map((benefit) => (
                <li key={benefit} className="flex items-center gap-2 text-sm text-gray-600">
                  <Check className="w-4 h-4 text-green-500" />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t">
          <p className="text-xs text-gray-500 text-center">
            Already a subscriber?{' '}
            <Link href="/login" className="text-primary-600 hover:underline">
              Sign in
            </Link>
            {' '}for full access.
          </p>
        </div>
      </div>
    </div>
  )
}
