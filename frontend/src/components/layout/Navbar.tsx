import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../ui/Button';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
    isActive ? 'bg-ink text-paper' : 'text-ink-soft hover:bg-paper-deep hover:text-ink'
  }`;

export function Navbar() {
  const { user, isAdmin, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-ink/5 bg-paper/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2 rounded-md">
          <span
            aria-hidden="true"
            className="grid h-8 w-8 place-items-center rounded-lg bg-ink font-display text-lg font-extrabold text-paper"
          >
            A
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight">
            Admit<span className="text-violet">One</span>
          </span>
        </Link>

        {user && (
          <>
            <nav
              aria-label="Main"
              className="order-3 -mx-1 flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto"
            >
              <NavLink to="/" end className={linkClass}>
                Events
              </NavLink>
              <NavLink to="/bookings" className={linkClass}>
                My bookings
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" className={linkClass}>
                  Admin
                </NavLink>
              )}
            </nav>
            <div className="ml-auto flex items-center gap-3">
              <span className="hidden text-right text-sm leading-tight sm:block">
                <span className="block font-semibold">{user.name}</span>
                <span className="eyebrow text-ink-faint">{isAdmin ? 'Admin' : 'Member'}</span>
              </span>
              <Button variant="ghost" size="sm" onClick={logout}>
                Log out
              </Button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
