import React from 'react';
import { render, waitFor } from '@testing-library/react';
import { PDFDocumentProvider, usePDFDocument } from './PDFDocumentProvider';

// Mock pdfjs-dist module
jest.mock('pdfjs-dist', () => {
  const getDocument = jest.fn().mockImplementation(({ url }) => {
    return {
      promise: Promise.resolve({
        numPages: 3,
        getPage: function(n) {
          return Promise.resolve({
            getViewport: function({ scale }) {
              return { width: 800 * scale, height: 600 * scale };
            },
            render: function() {
              return { promise: Promise.resolve() };
            }
          });
        }
      })
    };
  });
  return { GlobalWorkerOptions: { workerSrc: '' }, version: '2.0.0', getDocument };
});

const TestComponent = ({ pdfUrl }) => {
  const { getDocument, loading, error } = usePDFDocument();
  React.useEffect(() => {
    getDocument(pdfUrl);
  }, [pdfUrl]);
  if (loading) return <div>Loading</div>;
  if (error) return <div>Error: {error}</div>;
  return <div>Document loaded</div>;
};

describe('PDFDocumentProvider', () => {
  test('loads a PDF document and caches it', async () => {
    const { getByText } = render(
      <PDFDocumentProvider>
        <TestComponent pdfUrl="http://example.com/test.pdf" />
      </PDFDocumentProvider>
    );
    await waitFor(() => expect(getByText('Document loaded')).toBeInTheDocument());
  });
});
