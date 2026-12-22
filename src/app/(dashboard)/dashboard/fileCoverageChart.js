'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

const RADIUS = 54;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function FileCoverageChart({ records = [] }) {
  const { withFile, withoutFile, total, withFilePct, withoutFilePct } =
    useMemo(() => {
      let uploaded = 0;
      let missing = 0;

      for (const row of records) {
        if (row?.form_137_url && String(row.form_137_url).trim()) {
          uploaded += 1;
        } else {
          missing += 1;
        }
      }

      const sum = uploaded + missing;
      const uploadedPct = sum > 0 ? Math.round((uploaded / sum) * 100) : 0;
      const missingPct = sum > 0 ? 100 - uploadedPct : 0;

      return {
        withFile: uploaded,
        withoutFile: missing,
        total: sum,
        withFilePct: uploadedPct,
        withoutFilePct: missingPct,
      };
    }, [records]);

  const withFileLength = total > 0 ? (withFile / total) * CIRCUMFERENCE : 0;

  return (
    <section
      className="bg-white rounded-3 shadow-sm border-0 p-3 p-md-4 h-100 d-flex flex-column"
      aria-label="Form 137 file coverage"
    >
      <div className="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-4">
        <div>
          <h3 className="fs-6 fw-semibold text-dark mb-1">
            Form 137 File Coverage
          </h3>
          <p className="text-secondary small mb-0">
            Active records with an uploaded file versus missing.
          </p>
        </div>

        <Link
          href="/list"
          className="link-secondary small fw-medium text-decoration-none d-inline-flex align-items-center gap-1"
        >
          <span>Manage</span>
          <ArrowUpRight size={14} />
        </Link>
      </div>

      {total === 0 ? (
        <div className="flex-grow-1 d-flex align-items-center justify-content-center py-5 text-secondary small">
          No active records to measure yet.
        </div>
      ) : (
        <div className="d-flex flex-column flex-sm-row align-items-center justify-content-center gap-4 flex-grow-1 py-2">
          <div
            className="position-relative d-flex align-items-center justify-content-center flex-shrink-0"
            style={{ width: '148px', height: '148px' }}
          >
            <svg
              viewBox="0 0 140 140"
              width="148"
              height="148"
              role="img"
              aria-label={`With file ${withFile} (${withFilePct}%), No file ${withoutFile} (${withoutFilePct}%)`}
              style={{ transform: 'rotate(-90deg)' }}
            >
              {/* Base ring: No file */}
              <circle
                cx="70"
                cy="70"
                r={RADIUS}
                fill="none"
                stroke="#e9ecef"
                strokeWidth="18"
              />
              {/* Segment: With file */}
              <circle
                cx="70"
                cy="70"
                r={RADIUS}
                fill="none"
                stroke="#198754"
                strokeWidth="18"
                strokeDasharray={`${withFileLength} ${CIRCUMFERENCE}`}
                strokeLinecap="butt"
              />
            </svg>

            <div className="position-absolute text-center lh-1">
              <div className="fw-semibold text-dark fs-5">{withFilePct}%</div>
              <div
                className="text-secondary mt-1"
                style={{ fontSize: '0.72rem' }}
              >
                uploaded
              </div>
            </div>
          </div>

          <div className="d-flex flex-column gap-3 w-100" style={{ maxWidth: '220px' }}>
            <div className="d-flex align-items-center justify-content-between gap-3">
              <div className="d-flex align-items-center gap-2 small text-dark">
                <span
                  className="rounded-circle flex-shrink-0"
                  style={{
                    width: '10px',
                    height: '10px',
                    backgroundColor: '#198754',
                  }}
                  aria-hidden="true"
                />
                <span>With file</span>
              </div>
              <div className="text-end small">
                <span className="fw-semibold text-dark">{withFile}</span>{' '}
                <span className="text-secondary">({withFilePct}%)</span>
              </div>
            </div>

            <div className="d-flex align-items-center justify-content-between gap-3">
              <div className="d-flex align-items-center gap-2 small text-dark">
                <span
                  className="rounded-circle flex-shrink-0"
                  style={{
                    width: '10px',
                    height: '10px',
                    backgroundColor: '#e9ecef',
                    border: '1px solid var(--bs-border-color)',
                  }}
                  aria-hidden="true"
                />
                <span>No file</span>
              </div>
              <div className="text-end small">
                <span className="fw-semibold text-dark">{withoutFile}</span>{' '}
                <span className="text-secondary">({withoutFilePct}%)</span>
              </div>
            </div>

            <div className="pt-2 border-top d-flex align-items-center justify-content-between small text-secondary">
              <span>Total active</span>
              <span className="fw-medium text-dark">{total}</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
