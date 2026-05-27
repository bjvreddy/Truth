'use client'

import { useState, useCallback, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Upload, FileText, X, Check, Loader2, ChevronLeft } from 'lucide-react'

type UploadStatus = 'idle' | 'uploading' | 'processing' | 'complete' | 'error'

export default function NewMagazinePage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>('idle')
  const [uploadProgress, setUploadProgress] = useState(0)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const [categories, setCategories] = useState<Array<{ id: string, name: { en: string } }>>([])

  // Form data
  const [formData, setFormData] = useState({
    title: { en: '', te: '', hi: '' },
    subtitle: { en: '', te: '', hi: '' },
    editionNumber: '',
    editionDate: '',
    category: '',
    tags: '',
    isPremium: false,
  })

  // Fetch categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'
        const response = await fetch(`${API_BASE_URL}/categories/`)
        const data = await response.json()
        setCategories(Array.isArray(data) ? data : data.results || [])
      } catch (err) {
        console.error('Failed to fetch categories', err)
      }
    }
    fetchCategories()
  }, [])

  // Extracted data
  const [extractedData, setExtractedData] = useState<{
    pageCount: number
    fileSize: number
    pdfUrl: string
    coverUrl: string
    thumbnailUrl: string
    suggestedArticles: Array<any>
  } | null>(null)

  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null)

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0]
      const isPDF = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
      if (isPDF) {
        setSelectedFile(file)
        // Auto-start upload for better UX
        handleAutoUpload(file)
      } else {
        showToast('Please upload a valid PDF file.', 'error')
      }
    }
  }, [])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      const isPDF = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
      if (isPDF) {
        setSelectedFile(file)
        handleAutoUpload(file)
      } else {
        showToast('Please upload a valid PDF file.', 'error')
      }
    }
  }

  const handleAutoUpload = (file: File) => {
    // Small delay to let the UI update showing the selected file
    setTimeout(() => {
      startUpload(file)
    }, 100)
  }

  const startUpload = async (file: File) => {
    setUploadStatus('uploading')
    setUploadProgress(0)

    const progressInterval = setInterval(() => {
      setUploadProgress(p => p < 90 ? p + 10 : p)
    }, 500)

    try {
      const formDataData = new FormData()
      formDataData.append('pdf', file)

      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'
      const response = await fetch(`${API_BASE_URL}/magazine/upload/`, {
        method: 'POST',
        body: formDataData,
        credentials: 'include'
      })

      clearInterval(progressInterval)
      setUploadProgress(100)
      setUploadStatus('processing')

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.detail || `Upload failed with status ${response.status}`)
      }

      setExtractedData({
        pageCount: data.page_count,
        fileSize: data.file_size,
        pdfUrl: data.pdf_url,
        coverUrl: data.cover_url,
        thumbnailUrl: data.thumbnail_url,
        suggestedArticles: data.suggested_articles || []
      })

      if (data.suggested_title) {
        setFormData(prev => ({
          ...prev,
          title: { ...prev.title, en: data.suggested_title },
          editionNumber: prev.editionNumber || '1',
          editionDate: prev.editionDate || new Date().toISOString().split('T')[0]
        }))
      }

      setUploadStatus('complete')
      showToast('PDF processed successfully!', 'success')

      setTimeout(() => {
        setStep(2)
      }, 1000)
    } catch (err: any) {
      clearInterval(progressInterval)
      setUploadStatus('error')
      showToast(err.message || 'Error uploading file', 'error')
    }
  }

  const uploadPDF = async () => {
    if (!selectedFile) return
    startUpload(selectedFile)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStep(3) // Move to review step
  }

  const finalizeSubmission = async (publishStatus: 'draft' | 'published') => {
    if (!extractedData) return

    showToast(publishStatus === 'published' ? 'Publishing magazine...' : 'Saving as draft...', 'success')

    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api'

      // Slugify the title for the URL
      const slug = formData.title.en.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + formData.editionNumber

      const payload = {
        title: formData.title,
        subtitle: formData.subtitle,
        slug: slug,
        edition_number: parseInt(formData.editionNumber),
        edition_date: formData.editionDate,
        category_id: formData.category || null,
        tags: formData.tags.split(',').map(t => t.trim()).filter(t => t),
        is_premium: formData.isPremium,
        status: publishStatus,
        pdf_url: extractedData.pdfUrl,
        cover_image_url: extractedData.coverUrl,
        cover_image_thumbnail_url: extractedData.thumbnailUrl,
        pdf_page_count: extractedData.pageCount,
        pdf_file_size_bytes: extractedData.fileSize,
        articles: extractedData.suggestedArticles
      }

      const response = await fetch(`${API_BASE_URL}/magazines/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        credentials: 'include'
      })

      if (!response.ok) {
        const data = await response.json()
        let errorMessage = 'Failed to save magazine'

        if (typeof data === 'object') {
          // Flatten nested errors for toast
          const errors = Object.entries(data).map(([key, val]) => {
            const message = Array.isArray(val) ? val[0] : (typeof val === 'object' ? JSON.stringify(val) : val)
            return `${key}: ${message}`
          })
          errorMessage = errors.join(' | ').substring(0, 100)
        }

        throw new Error(errorMessage)
      }

      showToast(`Magazine ${publishStatus === 'published' ? 'published' : 'saved'} successfully!`, 'success')
      setTimeout(() => {
        router.push('/admin/magazines')
      }, 1500)
    } catch (err: any) {
      showToast(err.message || 'Error saving magazine', 'error')
    }
  }

  const updateArticle = (index: number, field: string, value: any) => {
    if (!extractedData) return
    const newArticles = [...extractedData.suggestedArticles]
    if (field === 'title_en') {
      newArticles[index].title.en = value
    } else {
      newArticles[index][field] = value
    }
    setExtractedData({ ...extractedData, suggestedArticles: newArticles })
  }

  const removeArticle = (index: number) => {
    if (!extractedData) return
    const newArticles = extractedData.suggestedArticles.filter((_, i) => i !== index)
    setExtractedData({ ...extractedData, suggestedArticles: newArticles })
  }

  return (
    <div>
      {toast && (
        <div className={`fixed bottom-4 right-4 px-6 py-3 rounded-lg shadow-lg text-white ${toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'} transition-opacity z-50`}>
          {toast.message}
        </div>
      )}
      <div className="flex items-center gap-4 mb-8">
        <Link
          href="/admin/magazines"
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Magazines
        </Link>
      </div>

      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-8">Upload New Magazine</h1>

        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-8">
          {['Upload PDF', 'Magazine Details', 'Review & Publish'].map((label, index) => (
            <div key={label} className="flex items-center">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full font-medium ${step > index + 1 ? 'bg-green-500 text-white' :
                  step === index + 1 ? 'bg-primary-600 text-white' :
                    'bg-gray-200 text-gray-500'
                }`}>
                {step > index + 1 ? <Check className="w-4 h-4" /> : index + 1}
              </div>
              <span className={`ml-2 text-sm ${step === index + 1 ? 'font-medium' : 'text-gray-500'}`}>
                {label}
              </span>
              {index < 2 && (
                <div className={`w-24 h-0.5 mx-4 ${step > index + 1 ? 'bg-green-500' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Upload PDF */}
        {step === 1 && (
          <div className="bg-white rounded-xl shadow p-8">
            <h2 className="text-lg font-semibold mb-6">Select PDF Magazine</h2>

            {uploadStatus === 'idle' && (
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${dragActive ? 'border-primary-500 bg-primary-50' : 'border-gray-300'
                  } ${selectedFile ? 'bg-gray-50' : ''}`}
              >
                {!selectedFile ? (
                  <>
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-xl font-medium mb-4">Click below to browse for your PDF</p>
                    <label className="inline-block px-8 py-3 bg-primary-600 text-white text-lg font-semibold rounded-lg cursor-pointer hover:bg-primary-700 shadow-md transform transition active:scale-95">
                      Browse Files
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                    </label>
                    <p className="text-gray-500 mt-6">or drag and drop here</p>
                  </>
                ) : (
                  <div className="flex flex-col items-center">
                    <FileText className="w-16 h-16 text-primary-600 mb-4" />
                    <p className="text-lg font-medium">{selectedFile.name}</p>
                    <p className="text-sm text-gray-500">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedFile(null);
                      }}
                      className="mt-4 text-red-600 hover:text-red-800 text-sm font-medium flex items-center gap-1"
                    >
                      <X className="w-4 h-4" /> Remove and select another
                    </button>
                  </div>
                )}
                <p className="text-sm text-gray-400 mt-8 italic">Supported format: PDF only (Max 100MB)</p>
              </div>
            )}

            {(uploadStatus === 'uploading' || uploadStatus === 'processing') && (
              <div className="text-center py-8">
                <Loader2 className="w-12 h-12 text-primary-600 mx-auto mb-4 animate-spin" />
                <p className="text-lg mb-4">
                  {uploadStatus === 'uploading' ? 'Uploading...' : 'Processing PDF...'}
                </p>
                {uploadStatus === 'uploading' && (
                  <div className="w-full max-w-md mx-auto">
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary-600 transition-all"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                    <p className="text-sm text-gray-500 mt-2">{uploadProgress}%</p>
                  </div>
                )}
                {uploadStatus === 'processing' && (
                  <p className="text-gray-500">Extracting cover image...</p>
                )}
              </div>
            )}

            {uploadStatus === 'complete' && extractedData && (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check className="w-8 h-8 text-green-600" />
                </div>
                <p className="text-lg font-medium mb-4">Upload Complete!</p>
                <p className="text-gray-500 mb-6">
                  Found {extractedData.pageCount} pages
                </p>
                <button
                  onClick={() => setStep(2)}
                  className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                >
                  Continue to Details
                </button>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Magazine Details */}
        {step === 2 && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-white rounded-xl shadow p-8">
              <h2 className="text-lg font-semibold mb-6">Magazine Details</h2>

              {/* Title Fields */}
              <div className="space-y-4">
                <h3 className="font-medium">Title (required)</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm text-gray-500 mb-1">English</label>
                    <input
                      type="text"
                      value={formData.title.en ?? ''}
                      onChange={(e) => setFormData({ ...formData, title: { ...formData.title, en: e.target.value } })}
                      className="w-full px-4 py-2 border rounded-lg"
                      placeholder="Magazine title"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-500 mb-1">Telugu</label>
                    <input
                      type="text"
                      value={formData.title.te ?? ''}
                      onChange={(e) => setFormData({ ...formData, title: { ...formData.title, te: e.target.value } })}
                      className="w-full px-4 py-2 border rounded-lg"
                      placeholder="మెగazine శీర్షిక"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-500 mb-1">Hindi</label>
                    <input
                      type="text"
                      value={formData.title.hi ?? ''}
                      onChange={(e) => setFormData({ ...formData, title: { ...formData.title, hi: e.target.value } })}
                      className="w-full px-4 py-2 border rounded-lg"
                      placeholder="पत्रिका शीर्षक"
                    />
                  </div>
                </div>
              </div>

              {/* Edition Info */}
              <div className="grid md:grid-cols-2 gap-4 mt-6">
                <div>
                  <label className="block text-sm font-medium mb-1">Edition Number</label>
                  <input
                    type="number"
                    value={formData.editionNumber ?? ''}
                    onChange={(e) => setFormData({ ...formData, editionNumber: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                    placeholder="24"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Edition Date</label>
                  <input
                    type="date"
                    value={formData.editionDate ?? ''}
                    onChange={(e) => setFormData({ ...formData, editionDate: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
              </div>

              {/* Category & Tags */}
              <div className="grid md:grid-cols-2 gap-4 mt-6">
                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <select
                    value={formData.category ?? ''}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                  >
                    <option value="">Select Category</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name?.en ?? 'Unnamed'}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Tags (comma-separated)</label>
                  <input
                    type="text"
                    value={formData.tags ?? ''}
                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg"
                    placeholder="news, politics, weekly"
                  />
                </div>
              </div>

              {/* Premium Toggle */}
              <div className="mt-6">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={formData.isPremium}
                    onChange={(e) => setFormData({ ...formData, isPremium: e.target.checked })}
                    className="w-5 h-5 text-primary-600 rounded"
                  />
                  <span className="font-medium">Premium Magazine</span>
                  <span className="text-sm text-gray-500">(Requires subscription to access)</span>
                </label>
              </div>
            </div>

            {/* Manual Article Creation */}
            {extractedData && (
              <div className="bg-white rounded-xl shadow p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-semibold">Magazine Articles ({extractedData.suggestedArticles.length})</h2>
                  <p className="text-sm text-gray-500 italic">Create articles manually for this edition</p>
                </div>
                <div className="space-y-4">
                  {extractedData.suggestedArticles.map((article, index) => (
                    <div key={index} className="p-4 border rounded-lg bg-gray-50 group hover:border-primary-300 transition-colors">
                      <div className="flex items-start gap-4">
                        <span className="w-8 h-8 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-sm font-medium shrink-0">
                          {index + 1}
                        </span>
                        <div className="flex-1 grid md:grid-cols-12 gap-4">
                          <div className="md:col-span-7">
                            <label className="block text-xs text-gray-400 mb-1">Article Title (English)</label>
                            <input
                              type="text"
                              value={article.title?.en ?? ''}
                              onChange={(e) => updateArticle(index, 'title_en', e.target.value)}
                              className="w-full bg-white px-3 py-1.5 border rounded text-sm font-medium"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-xs text-gray-400 mb-1">Start Page</label>
                            <input
                              type="number"
                              value={article.page_start ?? ''}
                              onChange={(e) => updateArticle(index, 'page_start', e.target.value ? parseInt(e.target.value) : null)}
                              className="w-full bg-white px-3 py-1.5 border rounded text-sm"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-xs text-gray-400 mb-1">End Page</label>
                            <input
                              type="number"
                              value={article.page_end ?? ''}
                              onChange={(e) => updateArticle(index, 'page_end', e.target.value ? parseInt(e.target.value) : null)}
                              className="w-full bg-white px-3 py-1.5 border rounded text-sm"
                            />
                          </div>
                          <div className="md:col-span-1 flex items-end justify-end">
                            <button
                              type="button"
                              onClick={() => removeArticle(index)}
                              className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                              title="Remove article"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      if (extractedData) {
                        const newArt = {
                          title: { en: 'New Article', te: '', hi: '' },
                          page_start: null,
                          page_end: null,
                          author: '',
                          excerpt: { en: '' },
                          content_text: { en: '' },
                          read_time_minutes: 5
                        }
                        setExtractedData({
                          ...extractedData,
                          suggestedArticles: [...extractedData.suggestedArticles, newArt]
                        })
                      }
                    }}
                    className="w-full py-3 border-2 border-dashed rounded-lg text-gray-500 hover:text-primary-600 hover:border-primary-300 transition-all font-medium"
                  >
                    + Add New Article
                  </button>
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-6 py-3 border rounded-lg hover:bg-gray-50 font-medium"
              >
                Back to Upload
              </button>
              <button
                type="submit"
                className="px-8 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-semibold shadow-lg shadow-primary-200"
              >
                Continue to Review
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Review & Publish */}
        {step === 3 && extractedData && (
          <div className="space-y-8">
            <div className="bg-white rounded-xl shadow overflow-hidden">
              <div className="bg-primary-600 px-8 py-6 text-white">
                <h2 className="text-xl font-bold">Review Magazine</h2>
                <p className="opacity-90">Verify all details before publishing to the platform</p>
              </div>

              <div className="p-8">
                <div className="grid md:grid-cols-3 gap-8">
                  {/* Left: Cover Preview */}
                  <div>
                    <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Cover Image</h3>
                    <div className="aspect-[3/4] bg-gray-100 rounded-lg overflow-hidden border">
                      {extractedData.coverUrl ? (
                        <img
                          src={extractedData.coverUrl.startsWith('http') ? extractedData.coverUrl : `http://127.0.0.1:8000${extractedData.coverUrl}`}
                          alt="Cover"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          No cover generated
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Middle & Right: Metadata */}
                  <div className="md:col-span-2 space-y-6">
                    <div>
                      <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">Magazine Title</h3>
                      <p className="text-2xl font-bold text-gray-900">{formData.title.en || 'Untitled'}</p>
                      {formData.subtitle.en && <p className="text-gray-500">{formData.subtitle.en}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-1">Edition</h3>
                        <p className="font-medium text-lg">#{formData.editionNumber} ({formData.editionDate})</p>
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-1">Category</h3>
                        <p className="font-medium text-lg">
                          {categories.find(c => c.id === formData.category)?.name?.en || 'Uncategorized'}
                        </p>
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-1">Access</h3>
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase ${formData.isPremium ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                          {formData.isPremium ? 'Premium' : 'Free'}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-1">PDF Info</h3>
                        <p className="text-sm">{extractedData.pageCount} pages • {(extractedData.fileSize / 1024 / 1024).toFixed(1)} MB</p>
                      </div>
                    </div>
                  </div>
                </div>

                <hr className="my-8" />

                <div>
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Table of Contents</h3>
                  <div className="space-y-2">
                    {extractedData.suggestedArticles.map((art, i) => (
                      <div key={i} className="flex justify-between items-center py-2 px-4 bg-gray-50 rounded">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-gray-400">0{i + 1}</span>
                          <span className="font-medium">{art.title?.en ?? 'Untitled'}</span>
                        </div>
                        <span className="text-sm text-gray-500">Pages {art.page_start ?? '?'} - {art.page_end ?? '?'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Final Actions */}
            <div className="flex justify-between items-center bg-gray-100 p-6 rounded-xl">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-6 py-3 bg-white border rounded-lg hover:bg-gray-50 font-medium transition-colors"
              >
                Back to Details
              </button>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => finalizeSubmission('draft')}
                  className="px-6 py-3 border border-primary-600 text-primary-600 rounded-lg hover:bg-primary-50 font-semibold transition-colors"
                >
                  Save as Draft
                </button>
                <button
                  type="button"
                  onClick={() => finalizeSubmission('published')}
                  className="px-8 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-bold shadow-lg shadow-primary-200 transition-all active:scale-95"
                >
                  Publish Now
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
