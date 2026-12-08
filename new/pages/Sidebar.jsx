import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { NavLink, useNavigate } from "react-router-dom";
import "./Sidebar.css";

const NAV_ITEMS = [
  { label: "Calendar", to: "/calendar", icon: "01", end: true },
  { label: "Add task", to: "/add", icon: "+" },
  { label: "Conflicts", to: "/conflicts", icon: "!" },
  { label: "Notifications", to: "/notifications", icon: "•" },
  { label: "Reports", to: "/reports", icon: "%" },
  { label: "Profile", to: "/profile", icon: "U" },
];

const AUTH_STORAGE_KEYS = ["token", "authToken", "accessToken", "refreshToken", "user", "deadlineUser", "deadlineEmail"];

const LOGIN_PATH = "/login";

function readStoredUser() {
  try {
    const raw = localStorage.getItem("user") || sessionStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "U";
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

function clearSession() {
  AUTH_STORAGE_KEYS.forEach((key) => {
    try {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    } catch {
    }
  });
}

function LogoMark() {
  return (
    <span className="ovr-logo" aria-hidden="true">
      <svg viewBox="0 0 32 32" width="22" height="22" fill="none">
        <circle cx="16" cy="16" r="9.5" stroke="currentColor" strokeWidth="3.2" />
        <circle cx="23.5" cy="8.5" r="3.2" fill="currentColor" />
      </svg>
    </span>
  );
}

function ConfirmLogout({ onCancel, onConfirm }) {
  const cancelRef = useRef(null);
  const confirmRef = useRef(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    cancelRef.current?.focus();
    return () => previouslyFocused?.focus?.();
  }, []);

  const onKeyDown = (e) => {
    if (e.key === "Escape") onCancel();
    if (e.key === "Tab") {
      const first = cancelRef.current;
      const last = confirmRef.current;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  return createPortal(
    <div className="ovr-modal-backdrop" onMouseDown={onCancel}>
      <div
        className="ovr-modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="ovr-logout-title"
        aria-describedby="ovr-logout-desc"
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        <span className="ovr-modal__icon" aria-hidden="true">
          <span aria-hidden="true">!</span>
        </span>
        <h2 id="ovr-logout-title">Log out of OVRAMANA?</h2>
        <p id="ovr-logout-desc">
          You&rsquo;ll need to sign in again to get back to your dashboard.
        </p>
        <div className="ovr-modal__actions">
          <button ref={cancelRef} type="button" className="ovr-btn ovr-btn--ghost" onClick={onCancel}>
            Stay signed in
          </button>
          <button ref={confirmRef} type="button" className="ovr-btn ovr-btn--danger" onClick={onConfirm}>
            Log out
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function Sidebar({
  collapsed = false,
  onToggle,
  isMobile = false,
  mobileOpen = false,
  onMobileClose,
  user,
  onLogout,
}) {
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [tip, setTip] = useState(null);

  const isCollapsed = collapsed && !isMobile;
  const profile =
    user ||
    readStoredUser() ||
    { name: localStorage.getItem("deadlineUser") || "Guest User", role: "Account" };

  useEffect(() => setTip(null), [isCollapsed]);

  const showTip = (e, label) => {
    if (!isCollapsed) return;
    const r = e.currentTarget.getBoundingClientRect();
    setTip({ label, top: r.top + r.height / 2, left: r.right + 12 });
  };
  const hideTip = () => setTip(null);
  const tipProps = (label) => ({
    onMouseEnter: (e) => showTip(e, label),
    onMouseLeave: hideTip,
    onFocus: (e) => showTip(e, label),
    onBlur: hideTip,
  });

  const handleNavigate = () => {
    hideTip();
    if (isMobile) onMobileClose?.();
  };

  const handleLogout = () => {
    clearSession();
    onLogout?.();
    setConfirmOpen(false);
    if (isMobile) onMobileClose?.();
    navigate(LOGIN_PATH, { replace: true });
  };

  const classes = [
    "ovr-sidebar",
    isCollapsed ? "is-collapsed" : "",
    isMobile ? "is-mobile" : "",
    isMobile && mobileOpen ? "is-open" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <aside className={classes} aria-label="Main navigation">
        <div className="ovr-sidebar__brand">
          <NavLink to="/calendar" className="ovr-brand" aria-label="OVRAMANA home" onClick={handleNavigate}>
            <LogoMark />
            <span className="ovr-brand__name ovr-label">OVRAMANA</span>
          </NavLink>

          {isMobile && (
            <button type="button" className="ovr-icon-btn" aria-label="Close menu" onClick={onMobileClose}>
              <span aria-hidden="true">x</span>
            </button>
          )}
        </div>

        {!isMobile && (
          <button
            type="button"
            className="ovr-toggle"
            onClick={onToggle}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!isCollapsed}
          >
            <span aria-hidden="true">&lt;</span>
          </button>
        )}

        <nav className="ovr-nav">
          <ul>
            {NAV_ITEMS.map(({ label, to, icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) => `ovr-item${isActive ? " is-active" : ""}`}
                  aria-label={label}
                  onClick={handleNavigate}
                  {...tipProps(label)}
                >
                  <span className="ovr-item__icon" aria-hidden="true">
                    {icon}
                  </span>
                  <span className="ovr-label">{label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ovr-sidebar__footer">
          <div className="ovr-profile" {...tipProps(`${profile.name} · ${profile.role}`)} tabIndex={isCollapsed ? 0 : -1}>
            <span className="ovr-avatar">
              {profile.avatar ? (
                <img src={profile.avatar} alt="" />
              ) : (
                getInitials(profile.name)
              )}
            </span>
            <span className="ovr-profile__text ovr-label">
              <strong>{profile.name}</strong>
              <small>{profile.role}</small>
            </span>
          </div>

          <button
            type="button"
            className="ovr-item ovr-item--logout"
            aria-label="Log out"
            onClick={() => setConfirmOpen(true)}
            {...tipProps("Log out")}
          >
            <span className="ovr-item__icon" aria-hidden="true">
              out
            </span>
            <span className="ovr-label">Log out</span>
          </button>
        </div>
      </aside>

      {tip &&
        createPortal(
          <div className="ovr-tooltip" role="tooltip" style={{ top: tip.top, left: tip.left }}>
            {tip.label}
          </div>,
          document.body
        )}

      {confirmOpen && (
        <ConfirmLogout onCancel={() => setConfirmOpen(false)} onConfirm={handleLogout} />
      )}
    </>
  );
}
