'use client'

import { useEffect, useState } from 'react'
import { 
  ArrowUp, 
  ArrowDown, 
  Plus, 
  Trash2, 
  Edit, 
  Save, 
  Eye, 
  EyeOff, 
  Loader2, 
  X, 
  Check, 
  Sliders, 
  PlusCircle, 
  Languages,
  LayoutGrid,
  Upload
} from 'lucide-react'
import { homepageApi } from '@/lib/api'

interface LocalizedString {
  en?: string;
  te?: string;
  hi?: string;
}

interface HomepageSection {
  id: string;
  section_type: 'hero' | 'why_choose_us' | 'choose_your_plan' | 'latest_magazines' | 'faqs' | 'custom';
  title?: LocalizedString;
  subtitle?: LocalizedString;
  content: any;
  sort_order: number;
  is_active: boolean;
}

const SECTION_TYPE_LABELS = {
  hero: 'Hero Slideshow & Ticker',
  why_choose_us: 'Why Choose Us Benefits',
  choose_your_plan: 'Subscription Plan Pricing',
  latest_magazines: 'Latest Magazines Carousel',
  faqs: 'Frequently Asked Questions',
  custom: 'Custom HTML / Banner Section'
}

const fallbackHeroImage = 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&q=80&w=1200';

export default function HomepageAdmin() {
  const [sections, setSections] = useState<HomepageSection[]>([])
  const [loading, setLoading] = useState(true)
  const [savingOrder, setSavingOrder] = useState(false)
  const [editingSection, setEditingSection] = useState<HomepageSection | null>(null)
  const [editForm, setEditForm] = useState<any>(null)
  const [activeLangTab, setActiveLangTab] = useState<'en' | 'te' | 'hi'>('en')
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null)

  const handleUploadSlideImage = async (sIdx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingIndex(sIdx)
    try {
      const response = await homepageApi.uploadImage(file)
      
      // Update slide image url
      const updatedSlides = [...editForm.content.slides]
      updatedSlides[sIdx] = {
        ...updatedSlides[sIdx],
        image_url: response.image_url
      }
      
      setEditForm((prev: any) => ({
        ...prev,
        content: {
          ...prev.content,
          slides: updatedSlides
        }
      }))
    } catch (err) {
      console.error('Failed to upload image:', err)
      alert('Failed to upload image. Please try again.')
    } finally {
      setUploadingIndex(null)
    }
  }

  // Load homepage sections
  useEffect(() => {
    loadSections()
  }, [])

  const loadSections = async () => {
    setLoading(true)
    try {
      const data = await homepageApi.list({ admin: true })
      // Handle potential paginated or direct array response
      const sectionsList = Array.isArray(data) ? data : (data?.results || [])
      // Order sections by their sort_order field
      const sorted = [...sectionsList].sort((a: any, b: any) => a.sort_order - b.sort_order)
      setSections(sorted)
    } catch (err) {
      console.error('Failed to load homepage sections:', err)
      alert('Failed to load homepage sections from backend.')
    } finally {
      setLoading(false)
    }
  }

  // Toggle active/inactive
  const handleToggleActive = async (section: HomepageSection) => {
    try {
      const updated = await homepageApi.update(section.id, { is_active: !section.is_active })
      setSections(prev => prev.map(s => s.id === section.id ? { ...s, is_active: updated.is_active } : s))
    } catch (err) {
      console.error('Failed to toggle active status:', err)
      alert('Failed to update section status.')
    }
  }

  // Move section Up or Down
  const handleMove = async (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return
    if (direction === 'down' && index === sections.length - 1) return

    const newSections = [...sections]
    const swapTarget = direction === 'up' ? index - 1 : index + 1
    
    // Swap items
    const temp = newSections[index]
    newSections[index] = newSections[swapTarget]
    newSections[swapTarget] = temp

    // Update sort_order locally
    const updatedSections = newSections.map((sec, idx) => ({
      ...sec,
      sort_order: idx
    }))

    setSections(updatedSections)
    setSavingOrder(true)

    try {
      const orders = updatedSections.map(s => ({
        id: s.id,
        sort_order: s.sort_order
      }))
      await homepageApi.reorder(orders)
    } catch (err) {
      console.error('Failed to save section order:', err)
      alert('Failed to save section order on the backend.')
      loadSections() // reload original order
    } finally {
      setSavingOrder(false)
    }
  }

  // Delete section
  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this section?')) return
    try {
      await homepageApi.delete(id)
      setSections(prev => prev.filter(s => s.id !== id))
      if (editingSection?.id === id) {
        setEditingSection(null)
      }
    } catch (err) {
      console.error('Failed to delete section:', err)
      alert('Failed to delete section.')
    }
  }

  // Add new Custom Section
  const handleAddCustomSection = async () => {
    const nextOrder = sections.length > 0 ? Math.max(...sections.map(s => s.sort_order)) + 1 : 0
    const newSectionPayload = {
      section_type: 'custom',
      is_active: false,
      sort_order: nextOrder,
      title: { en: 'New Custom Promo Section', te: 'కొత్త ప్రమోషనల్ విభాగం', hi: 'नया प्रचार अनुभाग' },
      subtitle: { en: 'Click edit to customize content', te: 'కంటెంట్ అనుకూలీకరించడానికి సవరించు క్లిక్ చేయండి', hi: 'सामग्री को अनुकूलित करने के लिए संपादन पर क्लिक करें' },
      content: {
        layout: 'one_column',
        background_color: '#f8fafc',
        text_color: '#0f172a',
        body: { en: 'Enter description text here.', te: 'ఇక్కడ వివరణను నమోదు చేయండి.', hi: 'यहाँ विवरण दर्ज करें।' },
        cta_buttons: [
          {
            text: { en: 'Learn More', te: 'మరింత తెలుసుకోండి', hi: 'अधिक जानें' },
            link: '/plans',
            variant: 'primary'
          }
        ]
      }
    }

    try {
      const created = await homepageApi.create(newSectionPayload)
      setSections(prev => [...prev, created])
      handleStartEdit(created)
    } catch (err: any) {
      console.error('Failed to create custom section:', err)
      if (err?.message?.includes('Authentication credentials') || err?.message?.includes('401') || err?.message?.includes('403')) {
        alert('Authentication error: Your session has expired or is mismatched due to a localhost/127.0.0.1 domain shift. Please log out and log back in to refresh your session.')
      } else {
        alert('Failed to create new custom section.')
      }
    }
  }

  // Start Editing a section
  const handleStartEdit = (section: HomepageSection) => {
    setEditingSection(section)
    // Deep clone content to prevent mutating state prematurely
    setEditForm({
      title: { en: section.title?.en || '', te: section.title?.te || '', hi: section.title?.hi || '' },
      subtitle: { en: section.subtitle?.en || '', te: section.subtitle?.te || '', hi: section.subtitle?.hi || '' },
      content: JSON.parse(JSON.stringify(section.content || {}))
    })
  }

  // Save Editing
  const handleSaveEdit = async () => {
    if (!editingSection || !editForm) return
    try {
      const updated = await homepageApi.update(editingSection.id, {
        title: editForm.title,
        subtitle: editForm.subtitle,
        content: editForm.content
      })
      setSections(prev => prev.map(s => s.id === editingSection.id ? updated : s))
      setEditingSection(null)
      setEditForm(null)
      alert('Section updated successfully!')
    } catch (err) {
      console.error('Failed to save section changes:', err)
      alert('Failed to save section changes.')
    }
  }

  // Helper to handle localized inputs
  const handleLocInput = (field: 'title' | 'subtitle', lang: 'en' | 'te' | 'hi', val: string) => {
    setEditForm((prev: any) => ({
      ...prev,
      [field]: {
        ...prev[field],
        [lang]: val
      }
    }))
  }

  if (loading && sections.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
        <Loader2 className="w-12 h-12 animate-spin text-blue-700 mb-4" />
        <p className="text-gray-500 font-medium">Loading Homepage Sections configuration...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Title block */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
            <Sliders className="w-6 h-6 text-blue-700" />
            Homepage Dynamic Layout Manager
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Drag, order, disable or customize layout sections of the homepage dynamically.
          </p>
        </div>
        <button 
          onClick={handleAddCustomSection}
          className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 text-white font-bold px-4 py-2.5 rounded-xl transition-colors text-sm shadow-sm"
        >
          <PlusCircle className="w-4 h-4" />
          Add Custom Section
        </button>
      </div>

      {/* Main content grid */}
      <div className="grid lg:grid-cols-12 gap-8">
        
        {/* Sections list column */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
            <span className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
              <LayoutGrid className="w-4 h-4 text-gray-500" />
              Layout Order
            </span>
            {savingOrder && (
              <span className="text-xs text-blue-600 font-semibold flex items-center gap-1">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving order...
              </span>
            )}
          </div>

          {sections.map((section, idx) => {
            const isEditing = editingSection?.id === section.id
            const displayTitle = section.title?.en || SECTION_TYPE_LABELS[section.section_type]
            return (
              <div 
                key={section.id}
                className={`bg-white rounded-xl border p-4 transition-all duration-300 relative shadow-sm ${
                  isEditing 
                    ? 'border-2 border-blue-600 ring-2 ring-blue-50' 
                    : section.is_active 
                      ? 'border-gray-200 hover:border-blue-200' 
                      : 'border-gray-200 bg-gray-50/50 opacity-75'
                }`}
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                        section.is_active ? 'bg-green-50 text-green-700 border border-green-200/50' : 'bg-gray-100 text-gray-500 border border-gray-200/50'
                      }`}>
                        {section.is_active ? 'Active' : 'Disabled'}
                      </span>
                      <span className="text-xs text-gray-400 font-medium font-mono">Sort #{section.sort_order}</span>
                    </div>
                    <h3 className="font-bold text-gray-900 truncate text-base">{displayTitle}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">{SECTION_TYPE_LABELS[section.section_type] || section.section_type}</p>
                  </div>

                  {/* Move, Toggle, Edit, Delete Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button 
                      onClick={() => handleMove(idx, 'up')}
                      disabled={idx === 0}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleMove(idx, 'down')}
                      disabled={idx === sections.length - 1}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleToggleActive(section)}
                      className={`p-1.5 rounded-lg border transition-colors ${
                        section.is_active 
                          ? 'text-green-600 bg-green-50/50 border-green-200 hover:bg-green-100/50' 
                          : 'text-gray-400 bg-gray-50 border-gray-200 hover:bg-gray-100'
                      }`}
                      title={section.is_active ? "Disable Section" : "Enable Section"}
                    >
                      {section.is_active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <button 
                      onClick={() => handleStartEdit(section)}
                      className={`p-1.5 rounded-lg ${isEditing ? 'text-white bg-blue-600 hover:bg-blue-700' : 'text-blue-600 bg-blue-50 hover:bg-blue-100'}`}
                      title="Edit Fields"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    {section.section_type === 'custom' && (
                      <button 
                        onClick={() => handleDelete(section.id)}
                        className="p-1.5 rounded-lg text-red-600 bg-red-50 hover:bg-red-100"
                        title="Delete Section"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Editor Form Column */}
        <div className="lg:col-span-7">
          {editingSection && editForm ? (
            <div className="bg-white rounded-xl border border-gray-200 shadow-md overflow-hidden">
              {/* Editor Header */}
              <div className="bg-gray-900 text-white px-6 py-4 flex items-center justify-between">
                <div>
                  <span className="text-xs uppercase font-extrabold text-blue-400 tracking-wider">Editor Panel</span>
                  <h2 className="text-lg font-bold truncate max-w-md">{editForm.title?.en || SECTION_TYPE_LABELS[editingSection.section_type]}</h2>
                </div>
                <button 
                  onClick={() => { setEditingSection(null); setEditForm(null); }}
                  className="text-gray-400 hover:text-white p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Editor Body */}
              <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
                {/* General Settings */}
                <div className="space-y-4 pb-4 border-b border-gray-100">
                  <h3 className="font-bold text-gray-900 text-sm">General Settings</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Section Type</label>
                      <input 
                        type="text"
                        value={SECTION_TYPE_LABELS[editingSection.section_type]}
                        disabled
                        className="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 text-gray-500 font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Section Identifier (English Title)</label>
                      <input 
                        type="text"
                        value={editForm.title?.en || ''}
                        onChange={(e) => handleLocInput('title', 'en', e.target.value)}
                        className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                      />
                    </div>
                  </div>
                </div>

                {/* Multilingual Title & Subtitle block */}
                {editingSection.section_type !== 'hero' && (
                  <div className="space-y-4 pb-4 border-b border-gray-100">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-gray-900 text-sm flex items-center gap-1">
                        <Languages className="w-4 h-4 text-blue-700" /> Localization Fields
                      </h3>
                      {/* Language Tabs */}
                      <div className="flex bg-gray-100 p-0.5 rounded-lg border border-gray-200/50">
                        {(['en', 'te', 'hi'] as const).map(lang => (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => setActiveLangTab(lang)}
                            className={`px-2.5 py-1 rounded text-xs font-bold uppercase transition-all ${
                              activeLangTab === lang ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500 hover:text-gray-900'
                            }`}
                          >
                            {lang}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      {/* English title is already editable in general settings, but show other languages here */}
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                          Section Title ({activeLangTab.toUpperCase()})
                        </label>
                        <input 
                          type="text"
                          value={editForm.title?.[activeLangTab] || ''}
                          onChange={(e) => handleLocInput('title', activeLangTab, e.target.value)}
                          className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                          Section Subtitle ({activeLangTab.toUpperCase()})
                        </label>
                        <input 
                          type="text"
                          value={editForm.subtitle?.[activeLangTab] || ''}
                          onChange={(e) => handleLocInput('subtitle', activeLangTab, e.target.value)}
                          className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Section Specific Content JSON fields */}
                <div className="space-y-4">
                  <h3 className="font-bold text-gray-900 text-sm">Content Details</h3>

                  {/* HERO TYPE EDITOR */}
                  {editingSection.section_type === 'hero' && (
                    <div className="space-y-6">
                      <div className="bg-gray-50 p-4 rounded-xl border border-gray-200/50 space-y-4">
                        <div className="flex justify-between items-center">
                          <label className="block text-xs font-extrabold text-gray-700 uppercase tracking-wider">
                            Trending News Ticker Translation
                          </label>
                          <div className="flex bg-gray-200 p-0.5 rounded-lg border border-gray-300/50">
                            {(['en', 'te', 'hi'] as const).map(lang => (
                              <button
                                key={lang}
                                type="button"
                                onClick={() => setActiveLangTab(lang)}
                                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-all ${
                                  activeLangTab === lang ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500'
                                }`}
                              >
                                {lang}
                              </button>
                            ))}
                          </div>
                        </div>
                        <textarea 
                          value={editForm.content.ticker_text?.[activeLangTab] || ''}
                          onChange={(e) => {
                            if (!editForm.content.ticker_text) editForm.content.ticker_text = {};
                            editForm.content.ticker_text[activeLangTab] = e.target.value;
                            setEditForm({ ...editForm });
                          }}
                          className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                          rows={2}
                        />
                      </div>

                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-extrabold text-gray-500 uppercase tracking-wider">Slideshow Articles ({editForm.content.slides?.length || 0})</span>
                          <button
                            type="button"
                            onClick={() => {
                              if (!editForm.content.slides) editForm.content.slides = [];
                              editForm.content.slides.push({
                                tag: { en: 'New', te: 'కొత్త', hi: 'नया' },
                                title: { en: 'Slide Title', te: 'స్లైడ్ శీర్షిక', hi: 'स्लाइड शीर्षक' },
                                description: { en: 'Description text...', te: 'వివరణ...', hi: 'विवरण...' },
                                read_time: { en: '5 Mins', te: '5 నిమి', hi: '5 मिनट' },
                                image_url: fallbackHeroImage
                              });
                              setEditForm({ ...editForm });
                            }}
                            className="text-blue-700 hover:text-blue-800 text-xs font-bold flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" /> Add Slide
                          </button>
                        </div>

                        {editForm.content.slides?.map((slide: any, sIdx: number) => (
                          <div key={sIdx} className="border border-gray-200 rounded-xl p-4 space-y-4 bg-white relative">
                            <button
                              type="button"
                              onClick={() => {
                                editForm.content.slides.splice(sIdx, 1);
                                setEditForm({ ...editForm });
                              }}
                              className="absolute top-4 right-4 text-red-500 hover:text-red-700 p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>

                            <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                              <span className="font-extrabold text-xs text-gray-700">Slide #{sIdx + 1}</span>
                              <div className="flex bg-gray-100 p-0.5 rounded-lg border border-gray-200/50 ml-auto">
                                {(['en', 'te', 'hi'] as const).map(lang => (
                                  <button
                                    key={lang}
                                    type="button"
                                    onClick={() => setActiveLangTab(lang)}
                                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-all ${
                                      activeLangTab === lang ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500'
                                    }`}
                                  >
                                    {lang}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Tag ({activeLangTab.toUpperCase()})</label>
                                <input 
                                  type="text" 
                                  value={slide.tag?.[activeLangTab] || ''}
                                  onChange={(e) => {
                                    if (!slide.tag) slide.tag = {};
                                    slide.tag[activeLangTab] = e.target.value;
                                    setEditForm({ ...editForm });
                                  }}
                                  className="w-full border border-gray-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-blue-500"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Read Time ({activeLangTab.toUpperCase()})</label>
                                <input 
                                  type="text" 
                                  value={slide.read_time?.[activeLangTab] || ''}
                                  onChange={(e) => {
                                    if (!slide.read_time) slide.read_time = {};
                                    slide.read_time[activeLangTab] = e.target.value;
                                    setEditForm({ ...editForm });
                                  }}
                                  className="w-full border border-gray-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-blue-500"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Title ({activeLangTab.toUpperCase()})</label>
                              <input 
                                type="text" 
                                value={slide.title?.[activeLangTab] || ''}
                                onChange={(e) => {
                                  if (!slide.title) slide.title = {};
                                  slide.title[activeLangTab] = e.target.value;
                                  setEditForm({ ...editForm });
                                }}
                                className="w-full border border-gray-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-blue-500"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Description ({activeLangTab.toUpperCase()})</label>
                              <textarea 
                                value={slide.description?.[activeLangTab] || ''}
                                onChange={(e) => {
                                  if (!slide.description) slide.description = {};
                                  slide.description[activeLangTab] = e.target.value;
                                  setEditForm({ ...editForm });
                                }}
                                className="w-full border border-gray-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-blue-500"
                                rows={2}
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Image URL / Upload Image</label>
                              <div className="flex gap-2">
                                <input 
                                  type="text" 
                                  value={slide.image_url || ''}
                                  onChange={(e) => {
                                    slide.image_url = e.target.value;
                                    setEditForm({ ...editForm });
                                  }}
                                  className="flex-1 border border-gray-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-blue-500 font-mono"
                                />
                                <label 
                                  htmlFor={`slide-upload-${sIdx}`}
                                  className="flex items-center gap-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold px-3 py-2 rounded-lg text-xs cursor-pointer transition-colors border border-gray-200 shadow-sm shrink-0"
                                >
                                  {uploadingIndex === sIdx ? (
                                    <>
                                      <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-700" />
                                      <span>Uploading...</span>
                                    </>
                                  ) : (
                                    <>
                                      <Upload className="w-3.5 h-3.5 text-gray-500" />
                                      <span>Browse</span>
                                    </>
                                  )}
                                </label>
                                <input 
                                  type="file" 
                                  accept="image/*" 
                                  id={`slide-upload-${sIdx}`}
                                  className="hidden" 
                                  onChange={(e) => handleUploadSlideImage(sIdx, e)}
                                />
                              </div>
                              {slide.image_url && (
                                <div className="mt-2 relative w-20 h-12 border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
                                  <img 
                                    src={slide.image_url} 
                                    alt={`Slide ${sIdx + 1} Preview`} 
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* WHY CHOOSE US EDITOR */}
                  {editingSection.section_type === 'why_choose_us' && (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-gray-500 uppercase tracking-wider">Benefit Cards</span>
                        <div className="flex bg-gray-100 p-0.5 rounded-lg border border-gray-200/50">
                          {(['en', 'te', 'hi'] as const).map(lang => (
                            <button
                              key={lang}
                              type="button"
                              onClick={() => setActiveLangTab(lang)}
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-all ${
                                activeLangTab === lang ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500'
                              }`}
                            >
                              {lang}
                            </button>
                          ))}
                        </div>
                      </div>

                      {editForm.content.cards?.map((card: any, cIdx: number) => (
                        <div key={cIdx} className="border border-gray-200 rounded-xl p-4 space-y-4 bg-white">
                          <span className="font-extrabold text-xs text-gray-700">Card #{cIdx + 1}</span>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Icon slug (e.g. book-open, shield, languages)</label>
                              <input 
                                type="text" 
                                value={card.icon || ''}
                                onChange={(e) => {
                                  card.icon = e.target.value;
                                  setEditForm({ ...editForm });
                                }}
                                className="w-full border border-gray-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-blue-500 font-mono"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Title ({activeLangTab.toUpperCase()})</label>
                              <input 
                                type="text" 
                                value={card.title?.[activeLangTab] || ''}
                                onChange={(e) => {
                                  if (!card.title) card.title = {};
                                  card.title[activeLangTab] = e.target.value;
                                  setEditForm({ ...editForm });
                                }}
                                className="w-full border border-gray-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-blue-500"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Description ({activeLangTab.toUpperCase()})</label>
                            <textarea 
                              value={card.description?.[activeLangTab] || ''}
                              onChange={(e) => {
                                if (!card.description) card.description = {};
                                card.description[activeLangTab] = e.target.value;
                                setEditForm({ ...editForm });
                              }}
                              className="w-full border border-gray-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-blue-500"
                              rows={2}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* PLANS EDITOR */}
                  {editingSection.section_type === 'choose_your_plan' && (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-gray-500 uppercase tracking-wider">Pricing Tiers</span>
                        <div className="flex bg-gray-100 p-0.5 rounded-lg border border-gray-200/50">
                          {(['en', 'te', 'hi'] as const).map(lang => (
                            <button
                              key={lang}
                              type="button"
                              onClick={() => setActiveLangTab(lang)}
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-all ${
                                activeLangTab === lang ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500'
                              }`}
                            >
                              {lang}
                            </button>
                          ))}
                        </div>
                      </div>

                      {editForm.content.plans?.map((plan: any, pIdx: number) => (
                        <div key={pIdx} className="border border-gray-200 rounded-xl p-4 space-y-4 bg-white relative">
                          <div className="flex justify-between items-center">
                            <span className="font-extrabold text-xs text-gray-700">Tier #{pIdx + 1} ({plan.plan_slug})</span>
                            <div className="flex items-center gap-2">
                              <input 
                                type="checkbox" 
                                id={`plan_feat_${pIdx}`}
                                checked={plan.is_featured || false}
                                onChange={(e) => {
                                  plan.is_featured = e.target.checked;
                                  setEditForm({ ...editForm });
                                }}
                              />
                              <label htmlFor={`plan_feat_${pIdx}`} className="text-xs font-bold text-gray-600">Featured Tier</label>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-4">
                            <div>
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Title ({activeLangTab.toUpperCase()})</label>
                              <input 
                                type="text" 
                                value={plan.title?.[activeLangTab] || ''}
                                onChange={(e) => {
                                  if (!plan.title) plan.title = {};
                                  plan.title[activeLangTab] = e.target.value;
                                  setEditForm({ ...editForm });
                                }}
                                className="w-full border border-gray-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-blue-500"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Price</label>
                              <input 
                                type="text" 
                                value={plan.price || ''}
                                onChange={(e) => {
                                  plan.price = e.target.value;
                                  setEditForm({ ...editForm });
                                }}
                                className="w-full border border-gray-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-blue-500 font-mono"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Billing Period ({activeLangTab.toUpperCase()})</label>
                              <input 
                                type="text" 
                                value={plan.billing_period?.[activeLangTab] || ''}
                                onChange={(e) => {
                                  if (!plan.billing_period) plan.billing_period = {};
                                  plan.billing_period[activeLangTab] = e.target.value;
                                  setEditForm({ ...editForm });
                                }}
                                className="w-full border border-gray-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-blue-500"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Button Text ({activeLangTab.toUpperCase()})</label>
                              <input 
                                type="text" 
                                value={plan.button_text?.[activeLangTab] || ''}
                                onChange={(e) => {
                                  if (!plan.button_text) plan.button_text = {};
                                  plan.button_text[activeLangTab] = e.target.value;
                                  setEditForm({ ...editForm });
                                }}
                                className="w-full border border-gray-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-blue-500"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Button Redirect Link</label>
                              <input 
                                type="text" 
                                value={plan.button_link || ''}
                                onChange={(e) => {
                                  plan.button_link = e.target.value;
                                  setEditForm({ ...editForm });
                                }}
                                className="w-full border border-gray-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-blue-500 font-mono"
                              />
                            </div>
                          </div>

                          {plan.is_featured && (
                            <div>
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Badge Text ({activeLangTab.toUpperCase()})</label>
                              <input 
                                type="text" 
                                value={plan.badge_text?.[activeLangTab] || ''}
                                onChange={(e) => {
                                  if (!plan.badge_text) plan.badge_text = {};
                                  plan.badge_text[activeLangTab] = e.target.value;
                                  setEditForm({ ...editForm });
                                }}
                                className="w-full border border-gray-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-blue-500"
                              />
                            </div>
                          )}

                          {/* Features array */}
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Features list ({activeLangTab.toUpperCase()})</label>
                              <button
                                type="button"
                                onClick={() => {
                                  if (!plan.features) plan.features = [];
                                  plan.features.push({ en: 'New Feature', te: 'కొత్త ఫీచర్', hi: 'नई सुविधा' });
                                  setEditForm({ ...editForm });
                                }}
                                className="text-blue-700 hover:text-blue-800 text-[10px] font-bold"
                              >
                                + Add Feature
                              </button>
                            </div>
                            {plan.features?.map((feat: any, fIdx: number) => (
                              <div key={fIdx} className="flex gap-2 items-center">
                                <input 
                                  type="text" 
                                  value={feat[activeLangTab] || ''}
                                  onChange={(e) => {
                                    feat[activeLangTab] = e.target.value;
                                    setEditForm({ ...editForm });
                                  }}
                                  className="flex-1 border border-gray-200 rounded p-1.5 text-xs"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    plan.features.splice(fIdx, 1);
                                    setEditForm({ ...editForm });
                                  }}
                                  className="text-red-500 hover:text-red-700"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* LATEST MAGAZINES EDITOR */}
                  {editingSection.section_type === 'latest_magazines' && (
                    <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-200/50">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Max Limit to display</label>
                        <input 
                          type="number" 
                          value={editForm.content.limit || 6}
                          onChange={(e) => {
                            editForm.content.limit = parseInt(e.target.value) || 6;
                            setEditForm({ ...editForm });
                          }}
                          className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">View All Button Redirect Link</label>
                        <input 
                          type="text" 
                          value={editForm.content.view_all_link || '/magazines'}
                          onChange={(e) => {
                            editForm.content.view_all_link = e.target.value;
                            setEditForm({ ...editForm });
                          }}
                          className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white font-mono"
                        />
                      </div>
                    </div>
                  )}

                  {/* FAQS EDITOR */}
                  {editingSection.section_type === 'faqs' && (
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-extrabold text-gray-500 uppercase tracking-wider">FAQ Q&A Pairs ({editForm.content.faqs?.length || 0})</span>
                        <div className="flex bg-gray-100 p-0.5 rounded-lg border border-gray-200/50">
                          {(['en', 'te', 'hi'] as const).map(lang => (
                            <button
                              key={lang}
                              type="button"
                              onClick={() => setActiveLangTab(lang)}
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-all ${
                                activeLangTab === lang ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500'
                              }`}
                            >
                              {lang}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <button
                          type="button"
                          onClick={() => {
                            if (!editForm.content.faqs) editForm.content.faqs = [];
                            editForm.content.faqs.push({
                              q: { en: 'New Question?', te: 'కొత్త ప్రశ్న?', hi: 'नया प्रश्न?' },
                              a: { en: 'New Answer text.', te: 'కొత్త సమాధానం.', hi: 'नया उत्तर।' }
                            });
                            setEditForm({ ...editForm });
                          }}
                          className="flex items-center gap-1 bg-gray-100 hover:bg-gray-200 border border-gray-300/50 text-gray-700 font-bold px-3 py-1.5 rounded-lg text-xs"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add FAQ Item
                        </button>

                        {editForm.content.faqs?.map((faq: any, fIdx: number) => (
                          <div key={fIdx} className="border border-gray-200 rounded-xl p-4 bg-white space-y-4 relative">
                            <button
                              type="button"
                              onClick={() => {
                                editForm.content.faqs.splice(fIdx, 1);
                                setEditForm({ ...editForm });
                              }}
                              className="absolute top-4 right-4 text-red-500 hover:text-red-700 p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                            <span className="font-extrabold text-xs text-gray-700">FAQ Item #{fIdx + 1}</span>
                            <div>
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Question ({activeLangTab.toUpperCase()})</label>
                              <input 
                                type="text"
                                value={faq.q?.[activeLangTab] || ''}
                                onChange={(e) => {
                                  if (!faq.q) faq.q = {};
                                  faq.q[activeLangTab] = e.target.value;
                                  setEditForm({ ...editForm });
                                }}
                                className="w-full border border-gray-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-blue-500"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Answer ({activeLangTab.toUpperCase()})</label>
                              <textarea
                                value={faq.a?.[activeLangTab] || ''}
                                onChange={(e) => {
                                  if (!faq.a) faq.a = {};
                                  faq.a[activeLangTab] = e.target.value;
                                  setEditForm({ ...editForm });
                                }}
                                className="w-full border border-gray-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-blue-500"
                                rows={2}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* CUSTOM SECTION TYPE EDITOR */}
                  {editingSection.section_type === 'custom' && (
                    <div className="space-y-6">
                      <div className="flex bg-gray-100 p-0.5 rounded-lg border border-gray-200/50 ml-auto w-fit">
                        {(['en', 'te', 'hi'] as const).map(lang => (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => setActiveLangTab(lang)}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-all ${
                              activeLangTab === lang ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500'
                            }`}
                          >
                            {lang}
                          </button>
                        ))}
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Background Color</label>
                          <div className="flex gap-2 items-center">
                            <input 
                              type="color"
                              value={editForm.content.background_color || '#ffffff'}
                              onChange={(e) => {
                                editForm.content.background_color = e.target.value;
                                setEditForm({ ...editForm });
                              }}
                              className="w-10 h-10 border border-gray-200 rounded cursor-pointer shrink-0"
                            />
                            <input 
                              type="text" 
                              value={editForm.content.background_color || '#ffffff'}
                              onChange={(e) => {
                                editForm.content.background_color = e.target.value;
                                setEditForm({ ...editForm });
                              }}
                              className="w-full border border-gray-200 rounded-lg p-2 text-xs font-mono"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Text Color</label>
                          <div className="flex gap-2 items-center">
                            <input 
                              type="color"
                              value={editForm.content.text_color || '#000000'}
                              onChange={(e) => {
                                editForm.content.text_color = e.target.value;
                                setEditForm({ ...editForm });
                              }}
                              className="w-10 h-10 border border-gray-200 rounded cursor-pointer shrink-0"
                            />
                            <input 
                              type="text" 
                              value={editForm.content.text_color || '#000000'}
                              onChange={(e) => {
                                editForm.content.text_color = e.target.value;
                                setEditForm({ ...editForm });
                              }}
                              className="w-full border border-gray-200 rounded-lg p-2 text-xs font-mono"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Layout Mode</label>
                          <select 
                            value={editForm.content.layout || 'one_column'}
                            onChange={(e) => {
                              editForm.content.layout = e.target.value;
                              setEditForm({ ...editForm });
                            }}
                            className="w-full border border-gray-200 rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-blue-500"
                          >
                            <option value="one_column">Centered Single Column</option>
                            <option value="two_column">Split Two Columns (Image side-by-side)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Side Image URL</label>
                          <input 
                            type="text" 
                            value={editForm.content.image_url || ''}
                            onChange={(e) => {
                              editForm.content.image_url = e.target.value;
                              setEditForm({ ...editForm });
                            }}
                            placeholder="https://..."
                            className="w-full border border-gray-200 rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-blue-500 font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Body Text ({activeLangTab.toUpperCase()}) (Supports basic HTML)</label>
                        <textarea 
                          value={editForm.content.body?.[activeLangTab] || ''}
                          onChange={(e) => {
                            if (!editForm.content.body) editForm.content.body = {};
                            editForm.content.body[activeLangTab] = e.target.value;
                            setEditForm({ ...editForm });
                          }}
                          className="w-full border border-gray-200 rounded-lg p-2.5 text-xs focus:ring-1 focus:ring-blue-500"
                          rows={4}
                        />
                      </div>

                      {/* CTA Buttons list */}
                      <div className="space-y-4">
                        <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                          <span className="text-xs font-extrabold text-gray-700 uppercase tracking-wider">CTA Buttons</span>
                          <button
                            type="button"
                            onClick={() => {
                              if (!editForm.content.cta_buttons) editForm.content.cta_buttons = [];
                              editForm.content.cta_buttons.push({
                                text: { en: 'Click Here', te: 'ఇక్కడ క్లిక్ చేయండి', hi: 'यहाँ क्लिक करें' },
                                link: '/plans',
                                variant: 'primary'
                              });
                              setEditForm({ ...editForm });
                            }}
                            className="text-blue-700 hover:text-blue-800 text-xs font-bold"
                          >
                            + Add Button
                          </button>
                        </div>

                        {editForm.content.cta_buttons?.map((btn: any, bIdx: number) => (
                          <div key={bIdx} className="bg-gray-50 p-4 rounded-lg border border-gray-200/50 space-y-4 relative">
                            <button
                              type="button"
                              onClick={() => {
                                editForm.content.cta_buttons.splice(bIdx, 1);
                                setEditForm({ ...editForm });
                              }}
                              className="absolute top-4 right-4 text-red-500 hover:text-red-700 p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                            <span className="text-xs font-bold text-gray-500">Button #{bIdx + 1}</span>

                            <div className="grid grid-cols-3 gap-4">
                              <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Button Text ({activeLangTab.toUpperCase()})</label>
                                <input 
                                  type="text" 
                                  value={btn.text?.[activeLangTab] || ''}
                                  onChange={(e) => {
                                    if (!btn.text) btn.text = {};
                                    btn.text[activeLangTab] = e.target.value;
                                    setEditForm({ ...editForm });
                                  }}
                                  className="w-full border border-gray-200 rounded p-1.5 text-xs bg-white"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Redirect Link</label>
                                <input 
                                  type="text" 
                                  value={btn.link || ''}
                                  onChange={(e) => {
                                    btn.link = e.target.value;
                                    setEditForm({ ...editForm });
                                  }}
                                  className="w-full border border-gray-200 rounded p-1.5 text-xs bg-white font-mono"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Button Variant</label>
                                <select 
                                  value={btn.variant || 'primary'}
                                  onChange={(e) => {
                                    btn.variant = e.target.value;
                                    setEditForm({ ...editForm });
                                  }}
                                  className="w-full border border-gray-200 rounded p-1.5 text-xs bg-white"
                                >
                                  <option value="primary">Primary Fill</option>
                                  <option value="secondary">Secondary Outline</option>
                                </select>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                    </div>
                  )}

                </div>
              </div>

              {/* Editor Footer */}
              <div className="bg-gray-50 px-6 py-4 flex justify-between items-center border-t border-gray-150">
                <button
                  type="button"
                  onClick={() => { setEditingSection(null); setEditForm(null); }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 font-semibold text-sm transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  className="flex items-center gap-1.5 bg-blue-700 hover:bg-blue-800 text-white px-5 py-2 rounded-lg font-bold text-sm transition-colors shadow-sm"
                >
                  <Save className="w-4 h-4" /> Save Changes
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm flex flex-col items-center justify-center text-center h-64">
              <Sliders className="w-12 h-12 text-gray-300 mb-4" />
              <h3 className="font-bold text-gray-900 text-lg mb-1">No Section Selected</h3>
              <p className="text-gray-500 text-sm max-w-sm">
                Click the edit button (<Edit className="w-3.5 h-3.5 inline text-blue-600" />) on any layout section on the left to begin customizing its content.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
