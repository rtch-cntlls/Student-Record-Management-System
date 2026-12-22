'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export default function SyGraduatedChart({ records = [] }) {
  const { data, maxCount, total } = useMemo(() => {
    const counts = new Map();

    for (const row of records) {
      const sy = row.sy_graduated?.trim() || 'Unspecified';
      counts.set(sy, (counts.get(sy) || 0) + 1);
    }

    const sorted = Array.from(counts.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => {
        if (a.label === 'Unspecified') return 1;
        if (b.label === 'Unspecified') return -1;
        return a.label.localeCompare(b.label, undefined, { numeric: true });
      });

    const max = sorted.reduce((acc, item) => Math.max(acc, item.count), 0);
    const sum = sorted.reduce((acc, item) => acc + item.count, 0);

    return {
      data: sorted,
      maxCount: max > 0 ? max : 1,
      total: sum,
    };
  }, [records]);

  const yTicks = useMemo(() => {
    if (maxCount <= 4) {
      return [maxCount, Math.ceil(maxCount / 2), 0].filter(
        (v, i, arr) => arr.indexOf(v) === i
      );
    }
    const step = Math.ceil(maxCount / 4);
    const top = step * 4;
    return [top, step * 3, step * 2, step, 0];
  }, [maxCount]);

  const scaleMax = yTicks[0] || 1;

  return (
    <section
      className="bg-white rounded-3 shadow-sm border-0 p-3 p-md-4 h-100 d-flex flex-column"
      aria-label="Records by school year graduated"
    >
      <div className="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-4">
        <div>
          <h3 className="fs-6 fw-semibold text-dark mb-1">
            Records by School Year
          </h3>
          <p className="text-secondary small mb-0">
            Distribution of {total} {total === 1 ? 'record' : 'records'} across
            graduating batches.
          </p>
        </div>

        <Link
          href="/list"
          className="link-secondary small fw-medium text-decoration-none d-inline-flex align-items-center gap-1"
        >
          <span>View all</span>
          <ArrowUpRight size={14} />
        </Link>
      </div>

      {data.length === 0 ? (
        <div className="flex-grow-1 d-flex align-items-center justify-content-center py-5 text-secondary small">
          No school year data available yet.
        </div>
      ) : (
        <div className="d-flex gap-3 flex-grow-1" style={{ minHeight: '220px' }}>
          <div
            className="d-flex flex-column justify-content-between text-end text-secondary user-select-none pb-4"
            style={{ fontSize: '0.72rem', minWidth: '24px' }}
            aria-hidden="true"
          >
            {yTicks.map((tick) => (
              <span key={tick} className="lh-1">
                {tick}
              </span>
            ))}
          </div>

          <div className="position-relative flex-grow-1 d-flex flex-column overflow-x-auto">
            <div
              className="position-absolute top-0 start-0 end-0 bottom-0 d-flex flex-column justify-content-between pb-4"
              style={{ pointerEvents: 'none' }}
              aria-hidden="true"
            >
              {yTicks.map((tick) => (
                <div
                  key={tick}
                  className="w-100"
                  style={{
                    borderTop: '1px dashed var(--bs-border-color)',
                    opacity: tick === 0 ? 0.9 : 0.55,
                  }}
                />
              ))}
            </div>

            <div className="position-relative z-1 d-flex align-items-end justify-content-around gap-2 gap-md-3 flex-grow-1 pb-4 px-1">
              {data.map((item) => {
                const heightPct = Math.max(
                  (item.count / scaleMax) * 100,
                  item.count > 0 ? 3 : 0
                );
                const share =
                  total > 0 ? Math.round((item.count / total) * 100) : 0;

                return (
                  <div
                    key={item.label}
                    className="sy-bar-col d-flex flex-column align-items-center justify-content-end h-100 flex-grow-1"
                    style={{ maxWidth: '72px', minWidth: '44px' }}
                    title={`SY ${item.label}: ${item.count} (${share}%)`}
                  >
                    <span
                      className="sy-bar-count small fw-semibold text-dark mb-1"
                      style={{ fontSize: '0.75rem' }}
                    >
                      {item.count}
                    </span>

                    <div
                      className="sy-bar w-100 rounded-top-2"
                      style={{
                        height: `${heightPct}%`,
                        backgroundColor: '#198754',
                        transition: 'height 0.25s ease, opacity 0.15s ease',
                      }}
                      role="img"
                      aria-label={`SY ${item.label}: ${item.count} records (${share}%)`}
                    />

                    <span
                      className="position-absolute bottom-0 text-secondary text-truncate text-center"
                      style={{
                        fontSize: '0.72rem',
                        maxWidth: '76px',
                      }}
                    >
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
