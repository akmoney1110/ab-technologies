import AcademyWorkspaceSwitcher from "../../../../security/AcademyWorkspaceSwitcher.jsx";
// FTA_HEADER_PHOTOGRAPH_V1
import useAccountPhoto from
    "../services/useAccountPhoto.js";

// FTA_HEADER_IDENTITY_V1
import useStudentIdentity from "../services/useStudentIdentity.js";
import { UserRound } from "lucide-react";

import { useEffect, useRef, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  Search,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  LockKeyhole,
  LogOut,
  GraduationCap,
  Globe,
  BookOpen,
  Compass,
  LayoutDashboard,
  Video,
  ArrowUpRight,
} from "lucide-react";

import "./professional-header.css";

const root = "/portal/academy/professional";

export default function ProfessionalHeader({
  data,
  security,
  menu,
  setMenu,
  onError,
}) {
  const location = useLocation();
  const navigate = useNavigate();

  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const accountRef = useRef(null);

  const photo = useAccountPhoto(
      security?.state === "active"
  );

  const view =
    new URLSearchParams(location.search).get("view")
    || "overview";

  const {
    identity,
    loading: identityLoading,
    error: identityError,
    refresh: refreshIdentity,
  } = useStudentIdentity(security?.state === "active");

  const studentName =
    identity?.full_name ||
    identity?.email ||
    (identityLoading ? "Loading identity..." : "My account");

  const initials = studentName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(word => word.charAt(0).toUpperCase())
    .join("");

  useEffect(() => {
    setAccountOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    function outside(event) {
      if (
        accountRef.current &&
        !accountRef.current.contains(event.target)
      ) {
        setAccountOpen(false);
      }
    }

    function escape(event) {
      if (event.key === "Escape") {
        setAccountOpen(false);
        setSearchOpen(false);
      }
    }

    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);

    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  function searchCourses(event) {
    event.preventDefault();

    const params = new URLSearchParams({
      view: "explore",
    });

    if (query.trim()) {
      params.set("q", query.trim());
    }

    navigate(`${root}?${params.toString()}`);
    setSearchOpen(false);
  }

  async function logout() {
    setAccountOpen(false);

    try {
      await security?.logout();
    } catch (error) {
      onError?.(error.message);
    }
  }

  const links = [
    [LayoutDashboard, "Overview", root, "overview"],
    [BookOpen, "My learning", `${root}?view=programme`, "programme"],
    [Compass, "Discover courses", `${root}?view=explore`, "explore"],
    [Video, "Live classroom", `${root}?view=classrooms`, "classrooms"],
    [UserRound, "My profile", `${root}?view=profile`, "profile"],
  ];

  return (
    <header className="fph-header">

      <div className="fph-institution-bar">
        <span>FIRST TECH ACADEMY</span>

        <div>
          <Globe size={13} />
          <span>Professional Education</span>
          <i />
          <span>Student Portal</span>
        </div>
      </div>

      <div className="fph-main-bar">

        <button
          className="fph-icon fph-mobile-menu"
          aria-label={menu ? "Close menu" : "Open menu"}
          aria-expanded={menu}
          onClick={() => setMenu(value => !value)}
        >
          {menu ? <X size={23}/> : <Menu size={23}/>}
        </button>

        <Link className="fph-brand" to={root}>
          <img
            src={`${import.meta.env.BASE_URL}branding/crestfirst.JPG`}
            alt="First Tech Academy crest"
          />

          <div>
            <strong>Professional Portal</strong>
            <small>Education. simplified.</small>
          </div>
        </Link>

        <div className="fph-current-programme">
          <div className="fph-programme-icon">
            <GraduationCap size={21} />
          </div>

          <div>
            <small>CURRENT PROGRAMME</small>
            <strong>{data?.title || "Professional Studies"}</strong>
          </div>
        </div>

        <div className="fph-actions"><AcademyWorkspaceSwitcher/>

          <button
            className="fph-icon"
            aria-label="Search courses"
            title="Search courses"
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen(value => !value)}
          >
            <Search size={21} />
          </button>

          <button
            className="fph-icon"
            aria-label="Lock workspace"
            title="Lock workspace"
            onClick={() => security?.lock()}
          >
            <LockKeyhole size={20} />
          </button>

          <div className="fph-separator" />

          <div className="fph-account" ref={accountRef}>

            <button
              className="fph-account-trigger"
              aria-expanded={accountOpen}
              onClick={() => setAccountOpen(value => !value)}
            >
              <span className="fph-avatar">
                {photo
        ? <img src={photo} alt="" />
        : initials || "S"}
              </span>

              <span className="fph-account-name">
                <strong>{studentName}</strong>
                <small>
                  {identity?.student_number ||
                    "Professional student"}
                </small>
              </span>

              <ChevronDown
                size={15}
                className={accountOpen ? "fph-rotate" : ""}
              />
            </button>

            {accountOpen && (
              <div className="fph-dropdown">

                <div className="fph-dropdown-profile">
                  <span className="fph-avatar">
                    {photo
        ? <img src={photo} alt="" />
        : initials || "S"}
                  </span>

                  <div>
                    <strong>{studentName}</strong>
                    <small className="fph-email">
                      {identity?.email}
                    </small>

                    {identity && (
                      <small className={
                        identity.is_email_verified
                          ? "fph-verified"
                          : "fph-unverified"
                      }>
                        {identity.is_email_verified
                          ? "Email verified"
                          : "Email not verified"}
                      </small>
                    )}
                  </div>
                </div>

                {identityError && (
                  <button onClick={refreshIdentity}>
                    Identity unavailable — Retry
                  </button>
                )}

                <Link to={`${root}?view=profile`}>
                  <UserRound size={18} />
                  My profile
                  <ChevronRight size={15} />
                </Link>

                <div className="fph-dropdown-programme">
                  <small>YOUR PROGRAMME</small>
                  <strong>{data?.title || "Professional Studies"}</strong>
                </div>

                <Link to={`${root}?view=programme`}>
                  <BookOpen size={18} />
                  My learning workspace
                  <ChevronRight size={15} />
                </Link>

                <Link to={`${root}/results`}>
                  <GraduationCap size={18} />
                  Academic records
                  <ChevronRight size={15} />
                </Link>

                <button
                  onClick={() => {
                    setAccountOpen(false);
                    security?.lock();
                  }}
                >
                  <LockKeyhole size={18} />
                  Lock workspace
                </button>

                <button
                  className="fph-signout"
                  onClick={logout}
                >
                  <LogOut size={18} />
                  Sign out
                </button>

              </div>
            )}

          </div>
        </div>
      </div>

      {searchOpen && (
        <form
          className="fph-search-panel"
          onSubmit={searchCourses}
        >
          <Search size={21} />

          <input
            autoFocus
            aria-label="Search professional courses"
            placeholder="Search professional programmes..."
            value={query}
            onChange={event => setQuery(event.target.value)}
          />

          <button type="submit">Search courses</button>

          <button
            type="button"
            className="fph-icon"
            aria-label="Close search"
            onClick={() => setSearchOpen(false)}
          >
            <X size={20} />
          </button>
        </form>
      )}

      <div className="fph-navigation-bar">

        <nav aria-label="Professional navigation">
          {links.map(([Icon, label, url, key]) => (
            <Link
              key={key}
              to={url}
              aria-current={
                location.pathname === root && view === key
                  ? "page"
                  : undefined
              }
            >
              <Icon size={17} strokeWidth={1.8} />
              {label}
            </Link>
          ))}
        </nav>

        <Link
          className="fph-explore-button"
          to={`${root}?view=explore`}
        >
          Explore programmes
          <ArrowUpRight size={16} />
        </Link>

      </div>

    </header>
  );
}
