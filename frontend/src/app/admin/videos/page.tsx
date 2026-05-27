'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Plus, Edit, Trash2, Loader2, Check, X, Video } from 'lucide-react'
import { videoApi } from '@/lib/api'

interface YouTubeVideo {
  id: string
  title: string
  youtube_id: string
  description: string
  published_at: string
  is_active: boolean
}

function extractYouTubeId(url: string) {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
}

export default function VideosManagementPage() {
  const [videos, setVideos] = useState<YouTubeVideo[]>([])
  const [loading, setLoading] = useState(true)
  const [editingVideo, setEditingVideo] = useState<YouTubeVideo | null>(null)
  const [showNewForm, setShowNewForm] = useState(false)
  const [newVideo, setNewVideo] = useState({
    title: '',
    youtube_id: '',
    description: '',
    is_active: true
  })
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    async function fetchVideos() {
      try {
        const data = await videoApi.list() as any
        setVideos(Array.isArray(data) ? data : data.results || [])
      } catch (error) {
        console.error('Failed to fetch videos:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchVideos()
  }, [])

  const handleUrlChange = (url: string) => {
    setYoutubeUrl(url)
    const id = extractYouTubeId(url)
    if (id) {
      if (editingVideo) {
        setEditingVideo({ ...editingVideo, youtube_id: id })
      } else {
        setNewVideo({ ...newVideo, youtube_id: id })
      }
    }
  }

  const handleSaveVideo = async () => {
    if (editingVideo) {
      setSaving(true)
      try {
        const updated = await videoApi.update(editingVideo.id, {
          title: editingVideo.title,
          youtube_id: editingVideo.youtube_id,
          description: editingVideo.description,
          is_active: editingVideo.is_active
        })
        setVideos(videos.map(v => v.id === updated.id ? updated : v))
        setEditingVideo(null)
      } catch (error) {
        console.error('Failed to update video:', error)
      }
      setSaving(false)
    } else if (showNewForm) {
      setSaving(true)
      try {
        const created = await videoApi.create(newVideo)
        setVideos([created, ...videos])
        setShowNewForm(false)
        setNewVideo({ title: '', youtube_id: '', description: '', is_active: true })
        setYoutubeUrl('')
      } catch (error) {
        console.error('Failed to create video:', error)
      }
      setSaving(false)
    }
  }

  const handleDeleteVideo = async (videoId: string) => {
    if (!confirm('Are you sure you want to delete this video?')) return

    try {
      await videoApi.delete(videoId)
      setVideos(videos.filter(v => v.id !== videoId))
    } catch (error) {
      console.error('Failed to delete video:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-gray-500 hover:text-gray-700">← Back</Link>
            <h1 className="text-xl font-bold flex items-center gap-2">
              <Video className="w-6 h-6" /> YouTube Videos
            </h1>
          </div>
          <button
            onClick={() => {
              setShowNewForm(true);
              setYoutubeUrl('');
            }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
          >
            <Plus className="w-4 h-4" />
            Add Video
          </button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-xl border overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-6 py-4 font-medium text-gray-600">Video</th>
                <th className="text-left px-6 py-4 font-medium text-gray-600">Title</th>
                <th className="text-left px-6 py-4 font-medium text-gray-600">Status</th>
                <th className="text-left px-6 py-4 font-medium text-gray-600">Date Added</th>
                <th className="text-right px-6 py-4 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {videos.map((video) => (
                <tr key={video.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <img 
                      src={`https://img.youtube.com/vi/${video.youtube_id}/default.jpg`} 
                      alt={video.title}
                      className="w-24 h-auto rounded"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-900">{video.title}</p>
                    <p className="text-sm text-gray-500 truncate max-w-xs">{video.description}</p>
                  </td>
                  <td className="px-6 py-4">
                    {video.is_active ? (
                      <span className="flex items-center gap-1 text-green-600"><Check className="w-4 h-4" /> Active</span>
                    ) : (
                      <span className="flex items-center gap-1 text-red-600"><X className="w-4 h-4" /> Inactive</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-gray-500">
                    {new Date(video.published_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => {
                          setEditingVideo(video);
                          setYoutubeUrl(`https://youtube.com/watch?v=${video.youtube_id}`);
                        }}
                        className="flex items-center gap-1 p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded font-medium"
                      >
                        <Edit className="w-4 h-4" /> Edit
                      </button>
                      <button
                        onClick={() => handleDeleteVideo(video.id)}
                        className="flex items-center gap-1 p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded font-medium"
                      >
                        <Trash2 className="w-4 h-4" /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {videos.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    No videos added yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New/Edit Modal */}
      {(showNewForm || editingVideo) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => { setShowNewForm(false); setEditingVideo(null); }} />
          <div className="relative bg-white rounded-xl shadow-2xl max-w-lg w-full mx-4 p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold mb-4">{editingVideo ? 'Edit Video' : 'Add Video'}</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">YouTube URL</label>
                <input
                  type="text"
                  placeholder="https://youtube.com/watch?v=..."
                  value={youtubeUrl}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                />
                {(editingVideo?.youtube_id || newVideo.youtube_id) && (
                  <p className="text-sm text-green-600 mt-1">
                    Valid ID extracted: {editingVideo?.youtube_id || newVideo.youtube_id}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                <input
                  type="text"
                  value={editingVideo?.title || newVideo.title}
                  onChange={(e) => {
                    if (editingVideo) {
                      setEditingVideo({ ...editingVideo, title: e.target.value })
                    } else {
                      setNewVideo({ ...newVideo, title: e.target.value })
                    }
                  }}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  rows={4}
                  value={editingVideo?.description || newVideo.description}
                  onChange={(e) => {
                    if (editingVideo) {
                      setEditingVideo({ ...editingVideo, description: e.target.value })
                    } else {
                      setNewVideo({ ...newVideo, description: e.target.value })
                    }
                  }}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={editingVideo ? editingVideo.is_active : newVideo.is_active}
                  onChange={(e) => {
                    if (editingVideo) {
                      setEditingVideo({ ...editingVideo, is_active: e.target.checked })
                    } else {
                      setNewVideo({ ...newVideo, is_active: e.target.checked })
                    }
                  }}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <label htmlFor="is_active" className="text-sm font-medium text-gray-700">
                  Active (Publicly Visible)
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => { setShowNewForm(false); setEditingVideo(null); }}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveVideo}
                disabled={saving || !(editingVideo?.title || newVideo.title) || !(editingVideo?.youtube_id || newVideo.youtube_id)}
                className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
