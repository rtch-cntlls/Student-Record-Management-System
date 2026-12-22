'use client';

import { useState, useTransition } from 'react';
import { updatePassword } from '@/features/settings/actions';

export default function PasswordSettingsForm() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e) => {
    e.preventDefault();
    setFeedback(null);

    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await updatePassword(formData);
      if (res?.error) {
        setFeedback({ type: 'danger', text: res.error });
      } else {
        setPassword('');
        setConfirmPassword('');
        setFeedback({ type: 'success', text: 'Password updated' });
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="d-flex flex-column gap-4">
      <div className="row g-3">
        <div className="col-sm-6">
          <label htmlFor="password" className="form-label small text-secondary mb-1">
            New password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            className="form-control settings-input"
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (feedback) setFeedback(null);
            }}
            required
          />
        </div>

        <div className="col-sm-6">
          <label
            htmlFor="confirm_password"
            className="form-label small text-secondary mb-1"
          >
            Confirm password
          </label>
          <input
            id="confirm_password"
            name="confirm_password"
            type="password"
            className="form-control settings-input"
            minLength={8}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (feedback) setFeedback(null);
            }}
            required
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
          {feedback?.text || 'Minimum 8 characters'}
        </span>

        <button
          type="submit"
          className="btn btn-outline-dark btn-sm px-3"
          disabled={isPending || !password || !confirmPassword}
        >
          {isPending ? 'Updating…' : 'Update password'}
        </button>
      </div>
    </form>
  );
}
