'use client'

import React from 'react'


export default function SEOPreview({ title, description, imageUrl }: any) {
  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded border">
        <div className="text-blue-700 font-medium">{title || 'Preview Title'}</div>
        <div className="text-sm text-gray-600">{description || 'Preview Description'}</div>
      </div>
      <div className="bg-white rounded border overflow-hidden">
        {imageUrl && <img src={imageUrl} alt="" className="w-full aspect-video object-cover" />}
        <div className="p-2 bg-gray-50 border-t">
          <div className="font-semibold">{title}</div>
          <div className="text-xs text-gray-500">{description}</div>
        </div>
      </div>
    </div>
  )
}
