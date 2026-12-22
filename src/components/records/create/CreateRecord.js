'use client';

import { useState, useEffect, useRef, useTransition } from 'react';
import { Plus, X, Upload, FileText, ExternalLink } from 'lucide-react';
import { createStudentRecord, updateStudentRecord } from '@/features/records/actions';
import '@/style/student-list.css';

export default function CreateRecordSheet({ record = null, onClose }) {
  const isControlledEdit = Boolean(record);
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = isControlledEdit ? true : internalOpen;

  const [fullName, setFullName] = useState('');
  const [syGraduated, setSyGraduated] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isPending, startTransition] = useTransition();
  const formRef = useRef(null);

  useEffect(() => {
    if (record) {
      setFullName(record.full_name || '');
      setSyGraduated(record.sy_graduated || '');
      setSelectedFile(null);
      setErrorMsg('');
    } else if (!internalOpen) {
      setFullName('');
      setSyGraduated('');
      setSelectedFile(null);
      setErrorMsg('');
    }
  }, [record, internalOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isPending) closeSheet();
    };

    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
    };
  });

  const closeSheet = () => {
    if (isPending) return;
    setErrorMsg('');
    setSelectedFile(null);
    formRef.current?.reset();
    if (isControlledEdit) {
      onClose?.();
    } else {
      setInternalOpen(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = isControlledEdit
        ? await updateStudentRecord(formData)
        : await createStudentRecord(formData);

      if (res?.error) {
        setErrorMsg(res.error);
        return;
      }
      closeSheet();
    });
  };

  return (
    <>
      {!isControlledEdit && (
        <button
          type="button"
          className="btn btn-success btn-sm rounded-4 d-inline-flex align-items-center gap-1 px-3"
          onClick={() => setInternalOpen(true)}
        >
          <Plus size={14} />
          <span>Add New Record</span>
        </button>
      )}

      {isOpen && (
        <>
          <div
            className="record-sheet-backdrop position-fixed top-0 start-0 w-100 h-100"
            onClick={closeSheet}
            aria-hidden="true"
          />

          <aside
            className="record-sheet-panel position-fixed top-0 end-0 h-100 bg-white d-flex flex-column"
            role="dialog"
            aria-modal="true"
            aria-labelledby="record-sheet-title"
          >
            {/* Header */}
            <div className="px-4 py-3 border-bottom d-flex align-items-start justify-content-between gap-3">
              <div>
                <h3 id="record-sheet-title" className="h6 fw-semibold text-dark mb-1">
                  {isControlledEdit ? 'Edit Student Record' : 'New Student Record'}
                </h3>
                <p className="text-secondary small mb-0">
                  {isControlledEdit
                    ? 'Update student details or replace the Form 137 scan.'
                    : 'Register a Form 137 entry and attach the scanned document.'}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-sm border-0 bg-transparent text-secondary p-1 rounded-2"
                onClick={closeSheet}
                aria-label="Close panel"
                disabled={isPending}
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              className="d-flex flex-column flex-grow-1 overflow-auto"
            >
              {isControlledEdit && (
                <>
                  <input type="hidden" name="id" value={record.id} />
                  <input
                    type="hidden"
                    name="existing_form_137_url"
                    value={record.form_137_url || ''}
                  />
                  <input
                    type="hidden"
                    name="current_status"
                    value={record.status || 'Pending'}
                  />
                </>
              )}

              <div className="p-4 d-flex flex-column gap-3 flex-grow-1">
                {errorMsg && (
                  <div className="alert alert-danger py-2 px-3 small mb-0">
                    {errorMsg}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="full_name"
                    className="form-label small fw-medium text-dark mb-1"
                  >
                    Student Full Name
                  </label>
                  <input
                    id="full_name"
                    name="full_name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="record-sheet-input form-control form-control-sm py-2"
                    placeholder="e.g. Dela Cruz, Juan M."
                    disabled={isPending}
                  />
                </div>

                <div>
                  <label
                    htmlFor="sy_graduated"
                    className="form-label small fw-medium text-dark mb-1"
                  >
                    School Year Graduated
                  </label>
                  <input
                    id="sy_graduated"
                    name="sy_graduated"
                    type="text"
                    required
                    value={syGraduated}
                    onChange={(e) => setSyGraduated(e.target.value)}
                    className="record-sheet-input form-control form-control-sm py-2"
                    placeholder="e.g. 2025-2026"
                    disabled={isPending}
                  />
                </div>

                <div>
                  <div className="d-flex align-items-center justify-content-between mb-1">
                    <span className="form-label small fw-medium text-dark mb-0">
                      Form 137 File
                    </span>
                    {isControlledEdit && record.form_137_url && (
                      <a
                        href={record.form_137_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-success small text-decoration-none d-inline-flex align-items-center gap-1"
                      >
                        <span>Current file</span>
                        <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                  <label
                    htmlFor="form_137_file"
                    className="record-sheet-dropzone rounded-3 p-3 w-100 d-flex flex-column align-items-center justify-content-center text-center gap-1"
                    role="button"
                  >
                    {selectedFile ? (
                      <>
                        <FileText size={20} className="text-success" />
                        <span className="small fw-medium text-dark text-break">
                          {selectedFile.name}
                        </span>
                        <span className="text-secondary small">
                          {(selectedFile.size / 1024).toFixed(1)} KB · Click to replace
                        </span>
                      </>
                    ) : (
                      <>
                        <Upload size={18} className="text-secondary" />
                        <span className="small fw-medium text-dark">
                          {isControlledEdit ? 'Upload replacement PDF or image' : 'Choose PDF or image'}
                        </span>
                        <span className="text-secondary small">
                          Up to 10 MB · Auto-marked Verified on upload
                        </span>
                      </>
                    )}
                    <input
                      id="form_137_file"
                      name="form_137_file"
                      type="file"
                      accept=".pdf,image/*"
                      className="d-none"
                      disabled={isPending}
                      onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>
              </div>

              {/* Footer */}
              <div className="px-4 py-3 border-top bg-body-tertiary d-flex align-items-center justify-content-end gap-2">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm rounded-3 px-3"
                  onClick={closeSheet}
                  disabled={isPending}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-success btn-sm rounded-3 px-3"
                  disabled={isPending}
                >
                  {isPending
                    ? 'Saving…'
                    : isControlledEdit
                      ? 'Save Changes'
                      : 'Save Record'}
                </button>
              </div>
            </form>
          </aside>
        </>
      )}
    </>
  );
}
