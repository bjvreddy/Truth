'use client'

import { useTranslation } from '@/lib/i18n'

interface CTAButton {
  text: Record<string, string>;
  link: string;
  variant?: 'primary' | 'secondary';
}

interface DynamicCustomSectionProps {
  title?: Record<string, string>;
  subtitle?: Record<string, string>;
  content: {
    layout?: 'one_column' | 'two_column';
    background_color?: string;
    text_color?: string;
    image_url?: string;
    body?: Record<string, string>;
    cta_buttons?: CTAButton[];
  };
}

export default function DynamicCustomSection({ title, subtitle, content }: DynamicCustomSectionProps) {
  const tr = useTranslation()

  const bgCol = content?.background_color || '#ffffff';
  const textCol = content?.text_color || '#1f2937';
  const layout = content?.layout || 'one_column';
  const imageUrl = content?.image_url;
  const bodyText = content?.body ? tr(content.body) : '';
  const buttons = content?.cta_buttons || [];

  return (
    <section className="py-20 border-t border-b border-gray-100/70" style={{ backgroundColor: bgCol, color: textCol }}>
      <div className="container mx-auto px-4 max-w-6xl">
        <div className={layout === 'two_column' && imageUrl ? 'grid md:grid-cols-2 gap-12 items-center' : 'max-w-3xl mx-auto text-center'}>
          {/* Image Column for two_column layout */}
          {layout === 'two_column' && imageUrl && (
            <div className="rounded-2xl overflow-hidden shadow-lg border border-gray-200/50 aspect-[4/3] bg-gray-100 relative">
              <img src={imageUrl} alt={title ? tr(title) : "Promo"} className="w-full h-full object-cover" />
            </div>
          )}

          {/* Text Content Column */}
          <div>
            {title && (
              <h2 className="text-3xl md:text-4xl font-extrabold mb-4 tracking-tight" style={{ color: textCol }}>
                {tr(title)}
              </h2>
            )}
            
            {subtitle && (
              <p className="text-lg opacity-85 mb-6 font-medium">
                {tr(subtitle)}
              </p>
            )}

            {bodyText && (
              <div 
                className="prose max-w-none opacity-90 leading-relaxed mb-8 text-base"
                style={{ color: textCol }}
                dangerouslySetInnerHTML={{ __html: bodyText.replace(/\n/g, '<br />') }}
              />
            )}

            {buttons.length > 0 && (
              <div className={`flex gap-4 flex-wrap ${layout === 'two_column' ? 'justify-start' : 'justify-center'}`}>
                {buttons.map((btn, idx) => {
                  const isPrimary = btn.variant !== 'secondary';
                  return (
                    <a key={idx} href={btn.link}>
                      <button 
                        className={`px-6 py-3.5 rounded-xl font-bold transition-all duration-300 shadow-sm ${
                          isPrimary 
                            ? 'bg-blue-700 text-white hover:bg-blue-800 hover:shadow-md' 
                            : 'border-2 bg-transparent hover:bg-black/5'
                        }`}
                        style={!isPrimary ? { borderColor: textCol, color: textCol } : {}}
                      >
                        {tr(btn.text)}
                      </button>
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
