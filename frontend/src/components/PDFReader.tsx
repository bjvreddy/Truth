'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import {
  ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Maximize2,
  X, Loader2, LayoutGrid
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Hotspot } from '@/lib/types'

interface PDFReaderProps {
  pdfUrl: string
  pageStart: number
  pageEnd: number
  hotspots?: Hotspot[]
  onClose?: () => void
  onPageChange?: (page: number) => void
  initialPage?: number
}

interface SmartElevationData {
  id: string
  html: string
  rect: DOMRect
}

export default function PDFReader({
  pdfUrl,
  pageStart,
  pageEnd,
  hotspots = [],
  onClose,
  onPageChange,
  initialPage
}: PDFReaderProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [currentPage, setCurrentPage] = useState(initialPage || pageStart)
  const [scale, setScale] = useState(1.0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeHotspot, setActiveHotspot] = useState<Hotspot | null>(null)
  const [smartElevation, setSmartElevation] = useState<SmartElevationData | null>(null)
  const [showThumbnails, setShowThumbnails] = useState(false)
  const [thumbnails, setThumbnails] = useState<string[]>([])
  
  const pdfDocRef = useRef<any>(null)
  const renderTaskRef = useRef<any>(null)

  // 1. Load the PDF Document
  useEffect(() => {
    let isMounted = true
    async function loadDocument() {
      if (typeof window === 'undefined') return
      setLoading(true)
      setError(null)
      try {
        const pdfjsLib = await import('pdfjs-dist')
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`
        const loadingTask = pdfjsLib.getDocument({ 
          url: pdfUrl,
          cMapUrl: `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/cmaps/`,
          cMapPacked: true,
          disableAutoFetch: true,
          disableStream: true
        })
        const pdf = await loadingTask.promise
        if (isMounted) {
          pdfDocRef.current = pdf
          setLoading(false)
          generateThumbnails(pdf)
        }
      } catch (err: any) { if (err && err.name === 'RenderingCancelledException') { console.warn('PDF rendering cancelled, likely due to navigation change'); setError(null); return; }
        console.error('Failed to load PDF:', err)
        if (isMounted) {
          setError(`Failed to load PDF: ${err instanceof Error ? err.message : 'Unknown error'}`)
          setLoading(false)
        }
      }
    }
    loadDocument()
    return () => {
      isMounted = false
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel()
        renderTaskRef.current = null
      }
      if (pdfDocRef.current) {
        pdfDocRef.current.destroy()
        pdfDocRef.current = null
      }
    }
  }, [pdfUrl])

  // Generate Thumbnails
  const generateThumbnails = async (pdf: any) => {
    try {
      const thumbs: string[] = []
      for (let i = 1; i <= Math.min(pdf.numPages, 50); i++) { // Limit to 50 for performance
        if (pdfDocRef.current !== pdf) break
        const page = await pdf.getPage(i)
        if (pdfDocRef.current !== pdf) break
        const viewport = page.getViewport({ scale: 0.2 })
        const canvas = document.createElement('canvas')
        const context = canvas.getContext('2d')
        canvas.height = viewport.height
        canvas.width = viewport.width
        if (context) {
          const renderTask = page.render({ canvasContext: context, viewport })
          await renderTask.promise
          if (pdfDocRef.current !== pdf) break
          thumbs.push(canvas.toDataURL())
        }
      }
      if (pdfDocRef.current === pdf) {
        setThumbnails(thumbs)
      }
    } catch (err: any) {
      if (err.name !== 'RenderingCancelledException') {
        console.error('Failed to generate thumbnails:', err)
      }
    }
  }

  // 2. Render the current page
  const renderPage = useCallback(async (pageNum: number, currentScale: number) => {
    if (!pdfDocRef.current || !canvasRef.current) return
    if (typeof pageNum !== 'number' || isNaN(pageNum) || pageNum < 1 || pageNum > pdfDocRef.current.numPages) return
    if (renderTaskRef.current) renderTaskRef.current.cancel()
    
    try {
      const page = await pdfDocRef.current.getPage(pageNum)
      const canvas = canvasRef.current
      const context = canvas.getContext('2d')
      if (!context) return

      const outputScale = window.devicePixelRatio || 1
      const viewport = page.getViewport({ scale: currentScale * outputScale })
      
      canvas.width = Math.floor(viewport.width)
      canvas.height = Math.floor(viewport.height)
      
      canvas.style.width = `${Math.floor(viewport.width / outputScale)}px`
      canvas.style.height = `${Math.floor(viewport.height / outputScale)}px`

      const renderContext = {
        canvasContext: context,
        viewport: viewport,
        enableWebGL: true
      }

      const renderTask = page.render(renderContext)
      renderTaskRef.current = renderTask
      await renderTask.promise
      renderTaskRef.current = null
    } catch (err: any) {
      if (err.name !== 'RenderingCancelledException') console.error('Failed to render page:', err)
    }
  }, [])

  useEffect(() => {
    if (!loading && pdfDocRef.current) renderPage(currentPage, scale)
  }, [currentPage, scale, loading, renderPage])

  // 3. Universal Smart Elevation
  const handlePageClick = (e: React.MouseEvent) => {
    if (activeHotspot || smartElevation || showThumbnails) return
    const canvas = canvasRef.current
    if (!canvas) return
    const canvasRect = canvas.getBoundingClientRect()
    if (e.clientX < canvasRect.left || e.clientX > canvasRect.right || e.clientY < canvasRect.top || e.clientY > canvasRect.bottom) return

    const viewWidth = 800
    const viewHeight = 600
    const clickX = e.clientX - canvasRect.left
    const clickY = e.clientY - canvasRect.top
    let left = clickX - (viewWidth / 2)
    let top = clickY - (viewHeight / 2)
    left = Math.max(0, Math.min(left, canvasRect.width - viewWidth))
    top = Math.max(0, Math.min(top, canvasRect.height - viewHeight))

    const cropCanvas = document.createElement('canvas')
    const cropCtx = cropCanvas.getContext('2d')
    const ratio = canvas.width / canvasRect.width
    cropCanvas.width = viewWidth * ratio
    cropCanvas.height = viewHeight * ratio
    if (cropCtx) {
      cropCtx.drawImage(canvas, left * ratio, top * ratio, viewWidth * ratio, viewHeight * ratio, 0, 0, viewWidth * ratio, viewHeight * ratio)
    }
    const visualSource = cropCanvas.toDataURL('image/png', 0.9)
    setSmartElevation({
      id: `smart-${Date.now()}`,
      html: `<div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: #fff;"><img src="${visualSource}" style="max-width: 100%; height: auto; display: block; border-radius: 4px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);" /></div>`,
      rect: new DOMRect(canvasRect.left + left, canvasRect.top + top, viewWidth, viewHeight)
    })
  }

  const goToPage = (page: number) => {
    const clampedPage = Math.max(pageStart, Math.min(pageEnd, page))
    setCurrentPage(clampedPage)
    onPageChange?.(clampedPage)
  }

  const zoomIn = () => setScale(s => Math.min(s + 0.25, 3.0))
  const zoomOut = () => setScale(s => Math.max(s - 0.25, 0.5))

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveHotspot(null)
        setSmartElevation(null)
        setShowThumbnails(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeHotspot, smartElevation])

  if (loading) return <div className="flex items-center justify-center h-full min-h-[400px]"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /><span className="ml-2 text-gray-500">Loading PDF...</span></div>
  if (error) return <div className="flex items-center justify-center h-full min-h-[400px] text-red-500">{error}</div>

  return (
    <div className="flex flex-col h-full bg-gray-100 no-print relative" ref={containerRef}>
      <style jsx global>{`@media print { .no-print { display: none !important; } }`}</style>

      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-white border-b z-20 shadow-sm">
        <div className="flex items-center gap-2">
          <button onClick={() => setShowThumbnails(!showThumbnails)} className={`p-2 rounded hover:bg-gray-100 ${showThumbnails ? 'bg-blue-50 text-blue-600' : ''}`} title="Thumbnails"><LayoutGrid className="w-4 h-4" /></button>
          <div className="w-px h-4 bg-gray-200 mx-1" />
          <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage <= pageStart} className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"><ChevronLeft className="w-4 h-4" /></button>
          <span className="text-sm font-medium">Page <input type="number" value={currentPage ?? ''} onChange={(e) => goToPage(parseInt(e.target.value) || (currentPage ?? pageStart))} className="w-12 px-1 text-center border rounded mx-1 focus:ring-1 focus:ring-blue-500 outline-none" min={pageStart} max={pageEnd} /> of {pageEnd}</span>
          <button onClick={() => goToPage((currentPage ?? pageStart) + 1)} disabled={(currentPage ?? pageStart) >= pageEnd} className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"><ChevronRight className="w-4 h-4" /></button>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={zoomOut} disabled={scale <= 0.5} className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"><ZoomOut className="w-4 h-4" /></button>
          <span className="text-sm w-16 text-center font-medium">{Math.round(scale * 100)}%</span>
          <button onClick={zoomIn} disabled={scale >= 3.0} className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"><ZoomIn className="w-4 h-4" /></button>
          <button onClick={() => containerRef.current?.requestFullscreen()} className="p-2 rounded hover:bg-gray-100"><Maximize2 className="w-4 h-4" /></button>
          {onClose && <button onClick={onClose} className="p-2 rounded hover:bg-gray-100"><X className="w-4 h-4" /></button>}
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden relative">
        {/* Thumbnails Sidebar */}
        <AnimatePresence>
          {showThumbnails && (
            <motion.aside
              initial={{ x: -200, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -200, opacity: 0 }}
              className="w-48 bg-gray-50 border-r overflow-y-auto p-4 z-10"
            >
              <div className="space-y-4">
                {thumbnails.map((src, i) => (
                  <button
                    key={i}
                    onClick={() => { goToPage(i + 1); setShowThumbnails(false); }}
                    className={`group relative block w-full rounded-lg border-2 transition-all ${currentPage === i + 1 ? 'border-blue-600 shadow-md scale-[1.02]' : 'border-transparent hover:border-gray-300'}`}
                  >
                    <img src={src} className="w-full h-auto rounded shadow-sm" alt={`Page ${i + 1}`} />
                    <span className={`absolute bottom-1 right-1 px-1.5 py-0.5 rounded text-[10px] font-bold ${currentPage === i + 1 ? 'bg-blue-600 text-white' : 'bg-black/50 text-white'}`}>
                      {i + 1}
                    </span>
                  </button>
                ))}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Reader Body */}
        <div className="flex-1 overflow-auto p-4 flex justify-center relative bg-gray-200/50 scrollbar-thin" onClick={handlePageClick}>
          <div className="relative shadow-2xl bg-white h-fit my-auto">
            <canvas ref={canvasRef} className="block cursor-zoom-in" style={{ height: 'auto', display: 'block' }} />
            {!loading && !error && (
              <div className="absolute inset-0 z-10 pointer-events-none">
                {hotspots.map((spot) => (
                  <div key={spot.id} className="absolute pointer-events-auto cursor-pointer hover:bg-white/10 border border-transparent hover:border-blue-400" style={{ left: `${spot.x}%`, top: `${spot.y}%`, width: `${spot.width}%`, height: `${spot.height}%` }} onClick={(e) => { e.stopPropagation(); setActiveHotspot(spot); }} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {smartElevation && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 overflow-hidden">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-[10px]" onClick={() => setSmartElevation(null)} />
            <motion.div layoutId={smartElevation.id} className="relative bg-white p-4 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] max-w-6xl w-full max-h-full overflow-y-auto" transition={{ type: 'spring', damping: 25, stiffness: 200 }}>
              <button onClick={() => setSmartElevation(null)} className="absolute top-6 right-6 p-2 bg-white/80 backdrop-blur-sm shadow-md hover:bg-gray-100 rounded-full transition-colors z-10"><X className="w-6 h-6 text-gray-900" /></button>
              <div dangerouslySetInnerHTML={{ __html: smartElevation.html }} />
              <div className="mt-6 pt-4 border-t flex justify-between items-center text-xs text-gray-400 uppercase tracking-widest font-bold">
                <span>Smart Elevation Mode</span>
                <span>ESC to exit</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeHotspot && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setActiveHotspot(null)} />
            <motion.div layoutId={`spot-${activeHotspot.id}`} className="relative bg-white w-full max-w-3xl max-h-full overflow-y-auto rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] flex flex-col" transition={{ type: 'spring', damping: 30, stiffness: 200 }}>
              <div className="sticky top-0 right-0 p-4 flex justify-end bg-white/80 backdrop-blur-sm border-b z-10"><button onClick={() => setActiveHotspot(null)} className="p-2 hover:bg-gray-100 rounded-full"><X className="w-6 h-6" /></button></div>
              <div className="p-8 md:p-12"><div className="prose prose-lg max-w-none prose-blue" dangerouslySetInnerHTML={{ __html: activeHotspot.htmlContent }} /></div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="px-4 py-2 bg-white border-t z-20 shadow-sm"><input type="range" min={pageStart} max={pageEnd} value={currentPage ?? pageStart ?? 0} onChange={(e) => goToPage(parseInt(e.target.value))} className="w-full cursor-pointer accent-blue-600" /></div>
    </div>
  )
}
