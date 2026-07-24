import { useEffect, useRef, useState } from 'react';
import pdfWorkerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import type { PDFDocumentLoadingTask, PDFDocumentProxy } from 'pdfjs-dist';

const RESUME_PATH = '/assets/resume.pdf';
const RESUME_DOWNLOAD_NAME = 'Charlie_Thompson_Resume.pdf';

function DownloadIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" focusable="false">
      <path d="M10 2.5v9.25m0 0 3.5-3.5M10 11.75l-3.5-3.5M3.25 13.5v2.25a1.75 1.75 0 0 0 1.75 1.75h10a1.75 1.75 0 0 0 1.75-1.75V13.5" />
    </svg>
  );
}

export default function Resume() {
  const pagesRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [pageCount, setPageCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let loadingTask: PDFDocumentLoadingTask | undefined;
    let pdfDocument: PDFDocumentProxy | undefined;
    const pagesElement = pagesRef.current;

    const renderResume = async () => {
      try {
        const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');
        pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
        loadingTask = pdfjsLib.getDocument({ url: RESUME_PATH });
        pdfDocument = await loadingTask.promise;

        if (cancelled || !pagesElement) {
          return;
        }

        setPageCount(pdfDocument.numPages);
        pagesElement.replaceChildren();

        for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber += 1) {
          const page = await pdfDocument.getPage(pageNumber);

          if (cancelled || !pagesElement) {
            page.cleanup();
            return;
          }

          const baseViewport = page.getViewport({ scale: 1 });
          const availableWidth = Math.max(pagesElement.clientWidth - 32, 280);
          const scale = Math.min(availableWidth / baseViewport.width, 1.5);
          const viewport = page.getViewport({ scale });
          const outputScale = Math.min(window.devicePixelRatio || 1, 2);
          const canvas = document.createElement('canvas');

          canvas.className = 'resume-page';
          canvas.setAttribute('role', 'img');
          canvas.setAttribute('aria-label', `Resume page ${pageNumber} of ${pdfDocument.numPages}`);
          canvas.width = Math.floor(viewport.width * outputScale);
          canvas.height = Math.floor(viewport.height * outputScale);
          canvas.style.width = `${viewport.width}px`;
          canvas.style.height = `${viewport.height}px`;
          pagesElement.appendChild(canvas);

          await page.render({
            canvas,
            viewport,
            transform: outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : undefined,
          }).promise;

          page.cleanup();
        }

        if (!cancelled) {
          setStatus('ready');
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Unable to render resume preview.', error);
          setStatus('error');
        }
      }
    };

    renderResume();

    return () => {
      cancelled = true;
      void loadingTask?.destroy();
      pagesElement?.replaceChildren();
    };
  }, []);

  return (
    <div className="AboutMe resume-page-layout">
      <section className="resume-panel" aria-labelledby="resume-title">
        <div className="resume-heading">
          <div>
            <p className="eyebrow">Resume</p>
            <h1 id="resume-title">A little more detail.</h1>
            <p className="resume-meta">
              {status === 'ready' ? `${pageCount} ${pageCount === 1 ? 'page' : 'pages'}` : 'PDF document'}
            </p>
          </div>
          <a className="resume-download" href={RESUME_PATH} download={RESUME_DOWNLOAD_NAME}>
            <DownloadIcon />
            <span>Download</span>
          </a>
        </div>

        <div className="resume-viewer" aria-busy={status === 'loading'}>
          <div className="resume-pages" ref={pagesRef} />
          {status === 'loading' && <p className="resume-status">Loading resume...</p>}
          {status === 'error' && (
            <div className="resume-status resume-error">
              <p>We couldn&apos;t preview the resume here.</p>
              <a href={RESUME_PATH} download={RESUME_DOWNLOAD_NAME}>Download the PDF</a>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
