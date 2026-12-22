'use client';

import { useState, useEffect, useTransition } from 'react';
import { X, Send, Printer } from 'lucide-react';
import { releaseStudentRecord } from '@/features/records/actions';
import '@/style/student-list.css';

function printForm137File(url, studentName) {
  if (!url) return;

  const isPdf = /\.pdf(\?|$)/i.test(url);
  const printWindow = window.open('', '_blank', 'width=900,height=700');

  if (!printWindow) {
    // Fallback if popups are blocked
    window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }

  if (isPdf) {
    printWindow.location.href = url;
    printWindow.addEventListener('load', () => {
      try {
        printWindow.focus();
        printWindow.print();
      } catch {
        // Cross-origin PDF viewers may require manual print from the opened tab
      }
    });
    return;
  }

  printWindow.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>Form 137 - ${studentName || 'Student Record'}</title>
        <style>
          html, body { margin: 0; padding: 0; height: 100%; background: #fff; }
          img { display: block; max-width: 100%; max-height: 100vh; margin: 0 auto; }
        </style>
      </head>
      <body>
        <img id="doc" src="${url}" alt="Form 137" />
        <script>
          const img = document.getElementById('doc');
          const triggerPrint = () => {
            window.focus();
            window.print();
          };
          if (img.complete) triggerPrint();
          else img.onload = triggerPrint;
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
}

export default function ReleaseRecordModal({ record, onClose, onReleased }) {
  const [recipientSchool, setRecipientSchool] = useState('');
  const [remarks, setRemarks] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isPending, startTransition] = useTransition();

  const currentCount = Number(record?.release_count || 0);
  const nextCount = currentCount + 1;
  const nextStage = nextCount === 1 ? 'First Release' : 'Second Release';
  const hasFile = Boolean(record?.form_137_url);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isPending) onClose?.();
    };

    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPending, onClose]);

  const handlePrint = () => {
    if (!hasFile) {
      setErrorMsg('No Form 137 file is attached to this student record.');
      return;
    }
    setErrorMsg('');
    printForm137File(record.form_137_url, record.full_name);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    startTransition(async () => {
      const res = await releaseStudentRecord(record, {
        recipientSchool: recipientSchool.trim(),
        remarks: remarks.trim(),
      });

      if (res?.error) {
        setErrorMsg(res.error);
        return;
      }

      onReleased?.(res);
      onClose?.();
    });
  };

  if (!record) return null;

  return (
    <>
      <div
        className="record-sheet-backdrop position-fixed top-0 start-0 w-100 h-100"
        onClick={() => !isPending && onClose?.()}
        aria-hidden="true"
      />

      <div
        className="position-fixed top-50 start-50 translate-middle w-100 px-3"
        style={{ maxWidth: '480px', zIndex: 1060 }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="release-modal-title"
      >
        <div className="bg-white border rounded-4 shadow-sm overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 border-bottom d-flex align-items-start justify-content-between gap-3">
            <div>
              <h3 id="release-modal-title" className="h6 fw-semibold text-dark mb-1">
                {nextStage} — Form 137
              </h3>
              <p className="text-secondary small mb-0">
                Confirm release details for this student record.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-sm border-0 bg-transparent text-secondary p-1 rounded-2"
              onClick={onClose}
              aria-label="Close modal"
              disabled={isPending}
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="p-4 d-flex flex-column gap-3">
              {errorMsg && (
                <div className="alert alert-danger py-2 px-3 small mb-0">
                  {errorMsg}
                </div>
              )}

              {/* Student summary */}
              <div className="bg-body-tertiary border rounded-3 px-3 py-2 d-flex align-items-center justify-content-between gap-2">
                <div className="min-w-0">
                  <div className="fw-semibold text-dark text-truncate small">
                    {record.full_name || 'Unnamed Record'}
                  </div>
                  <div className="text-secondary small">
                    SY {record.sy_graduated || '—'} · Current: {record.status || 'Pending'}
                  </div>
                </div>
                <span
                  className={`badge rounded-pill flex-shrink-0 ${
                    nextCount === 1
                      ? 'bg-success text-white'
                      : 'bg-info text-dark'
                  }`}
                >
                  Copy #{nextCount}
                </span>
              </div>

              <div>
                <label
                  htmlFor="recipient_school"
                  className="form-label small fw-medium text-dark mb-1"
                >
                  Recipient School / Requesting Party{' '}
                  <span className="text-secondary fw-normal">(optional)</span>
                </label>
                <input
                  id="recipient_school"
                  type="text"
                  value={recipientSchool}
                  onChange={(e) => setRecipientSchool(e.target.value)}
                  className="record-sheet-input form-control form-control-sm py-2"
                  placeholder="e.g. Cebu National High School"
                  disabled={isPending}
                  autoFocus
                />
              </div>

              <div>
                <label
                  htmlFor="release_remarks"
                  className="form-label small fw-medium text-dark mb-1"
                >
                  Remarks / Purpose{' '}
                  <span className="text-secondary fw-normal">(optional)</span>
                </label>
                <textarea
                  id="release_remarks"
                  rows={2}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="record-sheet-input form-control form-control-sm py-2"
                  placeholder="e.g. Transfer request, replacement copy, authorized representative"
                  disabled={isPending}
                />
              </div>
            </div>

            {/* Footer */}
            <div className="px-4 py-3 border-top bg-body-tertiary d-flex align-items-center justify-content-end gap-2">
                <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm rounded-3 px-3 d-inline-flex align-items-center gap-1"
                    onClick={handlePrint}
                    disabled={isPending || !hasFile}
                    title={hasFile ? 'Print Form 137' : 'No Form 137 file uploaded'}
                >
                    <Printer size={14} />
                    <span>Print</span>
                </button>
                <button
                  type="submit"
                  className="btn btn-success btn-sm rounded-3 px-3 d-inline-flex align-items-center gap-1"
                  disabled={isPending}
                >
                  <Send size={14} />
                  <span>{isPending ? 'Releasing…' : `Confirm ${nextStage}`}</span>
                </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
