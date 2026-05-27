'use client'

import React, { createContext, useContext, useState, useCallback } from 'react';

interface PDFDocumentContextType {
  getDocument: (url: string) => Promise<any>;
  loading: boolean;
  error: string | null;
}

const PDFDocumentContext = createContext<PDFDocumentContextType | undefined>(undefined);

export const PDFDocumentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cache, setCache] = useState<Record<string, any>>({});

  const getDocument = useCallback(async (url: string) => {
    if (cache[url]) {
      return cache[url];
    }
    setLoading(true);
    setError(null);
    try {
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
      const loadingTask = pdfjsLib.getDocument({ url });
      const pdf = await loadingTask.promise;
      setCache((prev) => ({ ...prev, [url]: pdf }));
      setLoading(false);
      return pdf;
    } catch (err: any) {
      setError(err?.message || 'Failed to load PDF document');
      setLoading(false);
      throw err;
    }
  }, [cache]);

  return (
    <PDFDocumentContext.Provider value={{ getDocument, loading, error }}>
      {children}
    </PDFDocumentContext.Provider>
  );
};

export const usePDFDocument = () => {
  const context = useContext(PDFDocumentContext);
  if (!context) {
    throw new Error('usePDFDocument must be used within a PDFDocumentProvider');
  }
  return context;
};
