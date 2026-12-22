'use client';

import { useState, useTransition } from 'react';
import { updateProfile } from '@/features/settings/actions';

export default function ProfileSettingsForm({
  initialFullName = '',
  email = '',
  role = 'Admin',
}) {
  const [fullName, setFullName] = useState(initialFullName);
  const [feedback, setFeedback] = useState(null);
  const [isPending, startTransition] = useTransition();

  const initial = (fullName || email || 'A').charAt(0).toUpperCase();
  const isDirty = fullName.trim() !== initialFullName.trim();

  const handleSubmit = (e) => {
    e.preventDefault();
    setFeedback(null);

    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await updateProfile(formData);
      if (res?.error) {
        setFeedback({ type: 'danger', text: res.error });
      } else {
        setFeedback({ type: 'success', text: 'Saved' });
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="d-flex flex-column gap-4">
      <div className="d-flex align-items-center gap-3">
        <div
          className="settings-avatar rounded-circle bg-dark text-white d-flex align-items-center justify-content-center fw-semibold flex-shrink-0"
          aria-hidden="true"
        >
          {initial}
        </div>
        <div className="min-w-0">
          <div className="fw-medium text-dark text-truncate">
            {fullName || 'Unnamed Admin'}
          </div>
          <div className="small text-secondary text-truncate">
            {email} · {role}
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-sm-6">
          <label htmlFor="full_name" className="form-label small text-secondary mb-1">
            Full name
          </label>
          <input
            id="full_name"
            name="full_name"
            type="text"
            className="form-control settings-input"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (feedback) setFeedback(null);
            }}
            required
          />
        </div>

        <div className="col-sm-6">
          <label htmlFor="email" className="form-label small text-secondary mb-1">
            Email
          </label>
          <input
            id="email"
            type="email"
            className="form-control settings-input bg-body-tertiary text-secondary"
            value={email}
            readOnly
            disabled
          />
        </div>
      </div>

      <div className="d-flex align-items-center justify-content-between pt-2">
        <span
          className={`small ${
            feedback?.type === 'danger'
              ? 'text-danger'
              : feedback?.type === 'success'
                ? 'text-success'
                : 'text-secondary'
          }`}
          role="status"
        >
          {feedback?.text || ''}
        </span>

        <button
          type="submit"
          className="btn btn-dark btn-sm px-3"
          disabled={isPending || !isDirty}
        >
          {isPending ? 'Saving…' : 'Save profile'}
        </button>
      </div>
    </form>
  );
}
