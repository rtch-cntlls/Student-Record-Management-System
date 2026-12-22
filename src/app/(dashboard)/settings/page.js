import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import ProfileSettingsForm from '@/components/settings/ProfileSettingsForm';
import PasswordSettingsForm from '@/components/settings/PasswordSettingsForm';
import { logout } from '@/features/auth/actions';
import '@/style/settings.css';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role, email')
    .eq('id', user.id)
    .maybeSingle();

  const email = profile?.email || user.email || '';
  const fullName = profile?.full_name || user.user_metadata?.full_name || '';
  const role = profile?.role || 'Admin';

  return (
    <div className="settings-shell">
      <div className="pb-4 border-bottom">
        <h2 className="h5 fw-semibold text-dark mb-1 tracking-tight">Settings</h2>
        <p className="text-secondary small mb-0">
          Account identity, authentication, and session controls.
        </p>
      </div>

      <div className="row g-4 g-lg-5 pt-2">
        <aside className="col-lg-3 d-none d-lg-block">
          <nav className="settings-nav d-flex flex-column gap-1" aria-label="Settings sections">
            <a href="#profile" className="settings-nav-link fw-medium text-dark">
              Profile
            </a>
            <a href="#security" className="settings-nav-link">
              Security
            </a>
            <a href="#session" className="settings-nav-link">
              Session
            </a>
          </nav>
        </aside>

        <div className="col-lg-9">
          <section id="profile" className="settings-section">
            <div className="mb-4">
              <h3 className="fs-6 fw-semibold text-dark mb-1">Profile</h3>
              <p className="text-secondary small mb-0">
                Shown in the top bar and recorded on Form 137 release actions.
              </p>
            </div>

            <ProfileSettingsForm
              initialFullName={fullName}
              email={email}
              role={role}
            />
          </section>

          <section id="security" className="settings-section">
            <div className="mb-4">
              <h3 className="fs-6 fw-semibold text-dark mb-1">Security</h3>
              <p className="text-secondary small mb-0">
                Change your password. Active sessions stay signed in unless revoked.
              </p>
            </div>

            <PasswordSettingsForm />
          </section>

          <section id="session" className="settings-section">
            <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
              <div>
                <h3 className="fs-6 fw-semibold text-dark mb-1">Sign out</h3>
                <p className="text-secondary small mb-0">
                  End your current session on this browser.
                </p>
              </div>

              <form action={logout} className="m-0 flex-shrink-0">
                <button
                  type="submit"
                  className="btn btn-outline-dark btn-sm px-3"
                >
                  Sign out
                </button>
              </form>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
