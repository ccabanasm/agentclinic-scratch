import { useState, useEffect, useRef } from "react";
import { Link } from "@remix-run/react";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/ailments", label: "Ailments" },
  { to: "/therapies", label: "Therapies" },
  { to: "/agents", label: "Agents" },
  { to: "/book", label: "Book Appointment" },
  { to: "/my-appointments", label: "My Appointments" },
];

export default function NavDrawer() {
  const [open, setOpen] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;

    const drawer = drawerRef.current;
    if (!drawer) return;

    const focusable = Array.from(
      drawer.querySelectorAll<HTMLElement>('a, button, [tabindex]:not([tabindex="-1"])')
    );
    focusable[0]?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key === "Tab" && focusable.length > 0) {
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <header className="site-header">
        <button
          className="hamburger-btn"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="nav-drawer"
        >
          ☰
        </button>
        <h2>AgentClinic</h2>
      </header>

      {open && <div className="drawer-overlay" onClick={close} aria-hidden="true" />}

      <aside
        id="nav-drawer"
        ref={drawerRef}
        className="nav-drawer"
        data-open={open}
        aria-label="Site navigation"
        aria-hidden={!open}
      >
        <div className="nav-drawer-header">
          <strong>Menu</strong>
          <button className="drawer-close-btn" onClick={close} aria-label="Close menu">
            ✕
          </button>
        </div>
        <nav>
          <ul>
            {NAV_LINKS.map(({ to, label }) => (
              <li key={to}>
                <Link to={to} onClick={close}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
}
