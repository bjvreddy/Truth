'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import { useEffect } from 'react'
import {
  Bold, Italic, Strikethrough, List, ListOrdered,
  Heading2, Heading3, Quote, Undo, Redo, Minus
} from 'lucide-react'

// Telugu Unicode range: U+0C00–U+0C7F
// Needs Noto Sans Telugu to render correctly
const TELUGU_FONT_FAMILY =
  "'Noto Sans Telugu', var(--font-noto-telugu), 'Mandali', 'Potti Sreeramulu', sans-serif"

const LATIN_FONT_FAMILY =
  "var(--font-inter), 'Inter', ui-sans-serif, system-ui, sans-serif"

interface RichTextEditorProps {
  value: string
  onChange: (content: string) => void
  placeholder?: string
  minHeight?: number
  language?: string   // 'te' | 'en' | 'hi'
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = 'Start writing...',
  minHeight = 400,
  language = 'en',
}: RichTextEditorProps) {
  const isTelugu = language === 'te'
  const isHindi = language === 'hi'
  const fontFamily = isTelugu ? TELUGU_FONT_FAMILY : LATIN_FONT_FAMILY
  const langAttr = isTelugu ? 'te' : isHindi ? 'hi' : 'en'
  const direction = 'ltr'

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder }),
    ],
    content: value,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
    editorProps: {
      attributes: {
        class: 'focus:outline-none px-4 py-3',
        style: `min-height: ${minHeight}px; font-family: ${fontFamily}; font-size: 1rem; line-height: 1.75; direction: ${direction};`,
        lang: langAttr,
        spellcheck: 'false',
      },
    },
    immediatelyRender: false,
  })

  // Sync external value changes (e.g. tab switch)
  useEffect(() => {
    if (!editor) return
    const current = editor.getHTML()
    if (current !== value) {
      editor.commands.setContent(value || '', { emitUpdate: false })
    }
  }, [value, editor])

  // Update font and lang when language changes (tab switch)
  useEffect(() => {
    if (!editor) return
    editor.view.dom.setAttribute('lang', langAttr)
    editor.view.dom.setAttribute(
      'style',
      `min-height: ${minHeight}px; font-family: ${fontFamily}; font-size: 1rem; line-height: 1.75; direction: ${direction};`
    )
  }, [language, editor])

  if (!editor) return null

  const ToolbarButton = ({
    onClick,
    active,
    title,
    children,
  }: {
    onClick: () => void
    active?: boolean
    title: string
    children: React.ReactNode
  }) => (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`p-1.5 rounded transition-colors ${
        active
          ? 'bg-blue-100 text-blue-700'
          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
      }`}
    >
      {children}
    </button>
  )

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 border-b border-gray-200 bg-gray-50">
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          active={editor.isActive('bold')}
          title="Bold"
        >
          <Bold className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          active={editor.isActive('italic')}
          title="Italic"
        >
          <Italic className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleStrike().run()}
          active={editor.isActive('strike')}
          title="Strikethrough"
        >
          <Strikethrough className="w-4 h-4" />
        </ToolbarButton>

        <div className="w-px h-4 bg-gray-300 mx-1" />

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          active={editor.isActive('heading', { level: 2 })}
          title="Heading 2"
        >
          <Heading2 className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          active={editor.isActive('heading', { level: 3 })}
          title="Heading 3"
        >
          <Heading3 className="w-4 h-4" />
        </ToolbarButton>

        <div className="w-px h-4 bg-gray-300 mx-1" />

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          active={editor.isActive('bulletList')}
          title="Bullet List"
        >
          <List className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          active={editor.isActive('orderedList')}
          title="Numbered List"
        >
          <ListOrdered className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          active={editor.isActive('blockquote')}
          title="Blockquote"
        >
          <Quote className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          title="Divider"
        >
          <Minus className="w-4 h-4" />
        </ToolbarButton>

        <div className="w-px h-4 bg-gray-300 mx-1" />

        <ToolbarButton
          onClick={() => editor.chain().focus().undo().run()}
          title="Undo"
        >
          <Undo className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().redo().run()}
          title="Redo"
        >
          <Redo className="w-4 h-4" />
        </ToolbarButton>

        {/* Language indicator */}
        <div className="ml-auto flex items-center">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
            isTelugu
              ? 'bg-orange-100 text-orange-700'
              : isHindi
              ? 'bg-purple-100 text-purple-700'
              : 'bg-blue-100 text-blue-700'
          }`}>
            {isTelugu ? '🇮🇳 Telugu' : isHindi ? '🇮🇳 Hindi' : '🇺🇸 English'}
          </span>
        </div>
      </div>

      {/* Editor area */}
      <div className="bg-white">
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Telugu:wght@100..900&display=swap');

          .tiptap p.is-editor-empty:first-child::before {
            color: #adb5bd;
            content: attr(data-placeholder);
            float: left;
            height: 0;
            pointer-events: none;
          }
          .tiptap { min-height: ${minHeight}px; }
          .tiptap h2 { font-size: 1.25rem; font-weight: 700; margin: 0.75rem 0 0.5rem; }
          .tiptap h3 { font-size: 1.1rem; font-weight: 600; margin: 0.5rem 0 0.25rem; }
          .tiptap ul { list-style: disc; padding-left: 1.5rem; }
          .tiptap ol { list-style: decimal; padding-left: 1.5rem; }
          .tiptap blockquote { border-left: 3px solid #e2e8f0; padding-left: 1rem; color: #64748b; }
          .tiptap hr { border: none; border-top: 1px solid #e2e8f0; margin: 1rem 0; }
          .tiptap p { margin: 0.25rem 0; }
          .tiptap[lang="te"],
          .tiptap[lang="te"] * {
            font-family: 'Noto Sans Telugu', var(--font-noto-telugu), sans-serif !important;
          }
        `}</style>
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}
