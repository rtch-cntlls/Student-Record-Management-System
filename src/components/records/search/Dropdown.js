'use client';

import { useState, useRef, useEffect } from 'react';
import { Filter, ChevronDown, Check } from 'lucide-react';

export default function LedgerDropdown({
  label,
  value,
  options,
  onChange,
  align = 'end',
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  const selected = options.find((opt) => opt.value === value) || options[0];

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div className="position-relative d-inline-block" ref={rootRef}>
      <button
        type="button"
        className={`filter-menu-trigger bg-white border rounded-pill px-3 small d-inline-flex align-items-center gap-2 text-body ${
          open ? 'is-open' : ''
        } ${value !== 'All' ? 'is-filtered' : ''}`}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={label}
        onClick={() => setOpen((prev) => !prev)}
      >
        <Filter
          size={13}
          className={value !== 'All' ? 'text-success flex-shrink-0' : 'text-secondary flex-shrink-0'}
          aria-hidden="true"
        />
        <span className="text-secondary fw-medium">{label}</span>
        <span className="text-dark fw-semibold">{selected?.label ?? value}</span>
        <ChevronDown size={14} className="filter-menu-chevron text-secondary" />
      </button>

      {open && (
        <div
          className={`filter-menu-popover position-absolute bg-white border rounded-3 p-1 ${
            align === 'start' ? 'start-0' : 'end-0'
          }`}
          role="listbox"
          aria-label={label}
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={active}
                className={`filter-menu-item w-100 border-0 bg-transparent rounded-2 px-2 py-2 small fw-medium text-start d-flex align-items-center justify-content-between ${
                  active ? 'is-selected' : 'text-body'
                }`}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
              >
                <span>{opt.label}</span>
                {active && <Check size={14} className="text-success flex-shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
