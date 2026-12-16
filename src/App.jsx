// FTA_TEACHER_TIMETABLE_V1
import TeacherTimetable from "./pages/portal/academy/teacher/TeacherTimetable.jsx";
// FTA_TEACHER_PROFILE_ROUTE_V1
import TeacherProfile from "./pages/portal/academy/teacher/TeacherProfile.jsx";
import TeacherRecruitment from "./pages/recruitment/TeacherRecruitment";
// FTA_PARTNER_REGISTRATION_ROUTES_V1
import PartnerRegistration from "./pages/portal/academy/referral/PartnerRegistration.jsx";
// FTA_FINANCE_WORKSPACE_V1
import FinanceWorkspace from "./pages/portal/academy/finance/FinanceWorkspace.jsx";
import DirectorWorkspace from "./pages/portal/academy/director/DirectorWorkspace.jsx";
// FTA_PRO_WORKSPACE_V1
import ProfessionalWorkspace from "./pages/portal/professional/ProfessionalWorkspace.jsx";
import AcademyGuestGuard from "./security/AcademyGuestGuard.jsx";
// FTA_DOMAIN_ROUTING_V1
import SiteDomainGuard from "./components/SiteDomainGuard";
import AcademyPaymentCallback from './pages/portal/academy/AcademyPaymentCallback';

import {
  useEffect,
  useState,
} from "react";

import {
  Routes,
  Route,
  Navigate,
  Link,
  useLocation,
} from "react-router-dom";

import "./App.css";

// ============================================================
// MAIN WEBSITE
// ============================================================

import ABNav from "./components/ABNav";
import Home from "./components/Home";
import RouteSEO from "./components/RouteSEO";

// ============================================================
// SERVICES
// ============================================================

import HardwareProcurement from "./components/services/HardwareProcurement";
import Networking from "./components/services/Networking";
import SoftwareSolutions from "./components/services/SoftwareSolutions";
import SecurityCommunications from "./components/services/SecurityCommunications";
import CorporateProcurement from "./components/services/CorporateProcurement";
import CloudManaged from "./components/services/CloudManaged";
import AiAutomation from "./components/services/AiAutomation";
import ITDeploymentSupport from "./components/services/ITDeploymentSupport";

import AcademyLogin from "./pages/portal/academy/AcademyLogin";
// ============================================================
// PROCUREMENT
// ============================================================
import FormSpecialization from "./pages/portal/academy/FormSpecialization";
import Institutional from "./components/services/Institutional";
import Suppliers from "./components/procurement/Suppliers";
import Verification from "./components/procurement/Verification";
import Hardware from "./components/procurement/Hardware";
import International from "./components/procurement/InternationalSourcing";
import Quotations from "./components/procurement/Quotations";
import Logistic from "./components/procurement/Logistic";
import StudentAssessmentPageForm1Practical
  from "./pages/portal/academy/StudentAssessmentPage_Form1Practical";
import ProcurementTracking from "./components/ProcurementTracking";

// ============================================================
// AB TECH BRIDGE ACADEMY — STUDENT PORTAL
// ============================================================

import AcademyLayout from "./pages/portal/academy/AcademyLayout";
import AcademyProfile from "./pages/portal/academy/AcademyProfile";
import StudentSchedule from "./pages/portal/academy/StudentSchedule";
import StudentFaculty from "./pages/portal/academy/StudentFaculty";

import AcademyDashboard from "./pages/portal/academy/AcademyDashboard";
import AcademyTuition from "./pages/portal/academy/AcademyTuition";
import AcademyPromotionEnrollment from "./pages/portal/academy/AcademyPromotionEnrollment";

import StudentRegistration from "./pages/portal/academy/StudentRegistration";

import StudentEnrollment from "./pages/portal/academy/StudentEnrollment";

import AcademyLessons from "./pages/portal/academy/AcademyLessons";

import StudentLessonPage from "./pages/portal/academy/StudentLessonPage";

import StudentAssessmentPage from "./pages/portal/academy/StudentAssessmentPage";

import StudentExaminationsPage from "./pages/portal/academy/StudentExaminationsPage";

// ============================================================
// AB TECH BRIDGE ACADEMY — PRACTICAL LABORATORIES
// ============================================================

import StudentLabPage from "./pages/portal/academy/StudentLabPage";

import StudentPracticalLabsPage from "./pages/portal/academy/StudentPracticalLabsPage";

import StudentTermLaboratory from "./pages/portal/academy/StudentTermLaboratory";
import DocumentVerification from "./pages/portal/academy/DocumentVerification";
// ============================================================
// AB TECH BRIDGE ACADEMY — TEACHER PORTAL
// ============================================================

import TeacherAcademyLayout from "./pages/portal/academy/teacher/TeacherAcademyLayout";

import TeacherAcademyDashboard from "./pages/portal/academy/teacher/TeacherAcademyDashboard";

import UnifiedTeacherLiveClasses from "./pages/portal/academy/teacher/UnifiedTeacherLiveClasses";

// ============================================================
// SOLUTIONS
// ============================================================

import Software from "./components/solutions/Software";
import Cloud from "./components/solutions/Cloud";
import Communications from "./components/solutions/Communications";
import Ai from "./components/solutions/Ai";
import BusinessSystems from "./components/solutions/BusinessSystems";
import Automation from "./components/solutions/Automation";
import Security from "./components/solutions/Security";
import ManagedIt from "./components/solutions/ManagedIt";

// ============================================================
// INDUSTRIES
// ============================================================

import Healthcare from "./components/industries/Healthcare";
import Government from "./components/industries/Government";
import Retail from "./components/industries/Retail";
import Education from "./components/industries/Education";
import Manufacturing from "./components/industries/Manufacturing";
import Ngos from "./components/industries/Ngos";
import Startups from "./components/industries/Startups";
import Business from "./components/industries/Business";

// ============================================================
// ABOUT
// ============================================================

import Who from "./components/about/Who";
import Why from "./components/about/Why";
import Capabilities from "./components/about/Capabilities";
import Partners from "./components/about/Partners";
import Approach from "./components/about/Approach";

// ============================================================
// RESOURCES
// ============================================================

import BuyingGuides from "./components/resource/BuyingGuides";
import ProcurementGuides from "./components/resource/ProcurementGuides";
import CaseStudies from "./components/resource/CaseStudies";
import TechnologyInsights from "./components/resource/TechnologyInsights";
import Faqs from "./components/resource/Faqs";
import Blog from "./components/resource/Blog";
import Learning from "./components/resource/Learning";

// ============================================================
// SUPPORT / CONTACT
// ============================================================

import Support from "./components/Support";
import Contact from "./components/Contact";
import AI from "./components/AI";

// ============================================================
// CLIENT PORTAL
// ============================================================

import PortalLogin from "./components/PortalLogin";

import ClientDashboard from "./pages/portal/ClientDashboard";

import Project from "./pages/portal/Project";

import ProjectWorkspace from "./pages/portal/ProjectWorkspace";

import StaffProjects from "./pages/portal/StaffProjects";

import StaffProcurement from "./pages/portal/StaffProcurement";

// ============================================================
// PROCUREMENT PORTAL
// ============================================================

import ProcurementList from "./pages/portal/ProcurementList";

import ProcurementDetails from "./pages/portal/ProcurementDetails";

import ClientProposal from "./components/ClientProposal";

import ClientProcurementProposal from "./components/ClientProcurementProposal";

// ============================================================
// PAYMENTS
// ============================================================

import PaymentDetail from "./pages/portal/PaymentDetail";

import PaymentHistory from "./pages/portal/PaymentHistory";

import PaymentCallback from "./pages/portal/PaymentCallback";

// ============================================================
// APPLICATION CONFIGURATION
// ============================================================

const THEME_STORAGE_KEY = "ab-theme";

const DEFAULT_THEME = "dark";

// ============================================================
// CENTRALIZED ACADEMY PATHS
// ============================================================

export const ACADEMY_PATHS = Object.freeze({

  ROOT: "/portal/academy",

  DASHBOARD: "/portal/academy",

  LESSONS: "/portal/academy/lessons",

  EXAMINATIONS:
    "/portal/academy/examinations",

  PRACTICAL_LABS:
    "/portal/academy/practical-labs",

  REGISTER:
    "/academy/register",

  ENROLL:
    "/academy/enroll",

  TEACHER_ROOT:
    "/portal/academy/teacher",

  TEACHER_LIVE_CLASSES:
    "/portal/academy/teacher/live-classes",

  lesson: (lessonId) =>
    `/portal/academy/lessons/${encodeURIComponent(lessonId)
    }`,

  assessment: (assessmentId) =>
    `/portal/academy/assessments/${encodeURIComponent(assessmentId)
    }`,

  laboratory: (exerciseId) =>
    `/portal/academy/labs/${encodeURIComponent(exerciseId)
    }`,

  termLaboratory: (termId) =>
    `/portal/academy/practical-labs/terms/${encodeURIComponent(termId)
    }`,

  termExercise: (termId, exerciseId) =>
    `/portal/academy/practical-labs/terms/${encodeURIComponent(termId)
    }/exercises/${encodeURIComponent(exerciseId)
    }`,
});

// ============================================================
// PUBLIC PROCUREMENT ROUTES
// ============================================================

const PUBLIC_PROCUREMENT_ROUTES = new Set([

  "/procurement/institutional",

  "/procurement/suppliers",

  "/procurement/verification",

  "/procurement/hardware",

  "/procurement/international",

  "/procurement/quotations",

  "/procurement/logistics",
]);

// ============================================================
// ROUTES THAT DO NOT REQUIRE PUBLIC WEBSITE NAVIGATION
// ============================================================

const HIDDEN_NAV_PREFIXES = [
  "/teacher",
  "/referral",


  "/portal",

  "/staff",

  "/track-procurement",

  "/proposals",

  "/payment",

  "/payments",

  "/academy",
  "/enroll",
  "/verify-document",
];

// ============================================================
// THEME HELPERS
// ============================================================

function getInitialTheme() {

  try {

    const savedTheme =
      localStorage.getItem(
        THEME_STORAGE_KEY
      );

    if (
      savedTheme === "dark" ||
      savedTheme === "light"
    ) {

      return savedTheme;
    }

  } catch (error) {

    console.warn(
      "Unable to read saved theme:",
      error
    );
  }

  return DEFAULT_THEME;
}

// ============================================================
// PATH HELPERS
// ============================================================

function normalizePathname(pathname) {

  const normalized = String(
    pathname || "/"
  ).toLowerCase();

  return (
    normalized.replace(/\/+$/, "") ||
    "/"
  );
}

function matchesPathPrefix(
  pathname,
  prefix
) {

  return (

    pathname === prefix ||

    pathname.startsWith(
      `${prefix}/`
    )
  );
}

// ============================================================
// PUBLIC NAVIGATION VISIBILITY
// ============================================================

function shouldHideNavigation(pathname) {

  const normalizedPath =
    normalizePathname(pathname);

  // --------------------------------------------------------
  // PORTAL, STAFF, PAYMENTS AND ACADEMY
  // --------------------------------------------------------

  const isHiddenRoute =
    HIDDEN_NAV_PREFIXES.some(
      (prefix) =>
        matchesPathPrefix(
          normalizedPath,
          prefix
        )
    );

  if (isHiddenRoute) {

    return true;
  }

  // --------------------------------------------------------
  // PRIVATE / TOKEN-BASED PROCUREMENT DETAILS
  // --------------------------------------------------------

  const isProcurementDetail =

    normalizedPath.startsWith(
      "/procurement/"
    ) &&

    !PUBLIC_PROCUREMENT_ROUTES.has(
      normalizedPath
    );

  if (isProcurementDetail) {

    return true;
  }

  return false;
}

// ============================================================
// SCROLL MANAGEMENT
// ============================================================

function ScrollToTop() {

  const {
    pathname,
    hash,
  } = useLocation();

  useEffect(() => {

    // Preserve normal anchor-link navigation.
    if (hash) {

      let elementId;

      try {

        elementId =
          decodeURIComponent(
            hash.slice(1)
          );

      } catch {

        elementId =
          hash.slice(1);
      }

      const element =
        document.getElementById(
          elementId
        );

      if (element) {

        element.scrollIntoView({
          behavior: "auto",
          block: "start",
        });

        return;
      }
    }

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "auto",
    });

  }, [pathname, hash]);

  return null;
}

// ============================================================
// PROFESSIONAL NOT FOUND PAGE
// ============================================================

function NotFoundPage({
  academy = false,
  teacher = false,
}) {

  const location = useLocation();

  const destination = teacher

    ? ACADEMY_PATHS.TEACHER_ROOT

    : academy

      ? ACADEMY_PATHS.DASHBOARD

      : "/";

  const destinationLabel = teacher

    ? "Teacher dashboard"

    : academy

      ? "Academy dashboard"

      : "Back to homepage";

  return (

    <section
      className="
              relative
              flex
              min-h-[70vh]
              items-center
              justify-center
              overflow-hidden
              px-5
              py-16
          "
    >

      {/* Decorative background */}

      <div
        aria-hidden="true"
        className="
                  pointer-events-none
                  absolute
                  inset-0
                  overflow-hidden
              "
      >

        <div
          className="
                      absolute
                      -left-32
                      -top-32
                      h-96
                      w-96
                      rounded-full
                      bg-blue-500/10
                      blur-3xl
                  "
        />

        <div
          className="
                      absolute
                      -bottom-32
                      -right-32
                      h-96
                      w-96
                      rounded-full
                      bg-cyan-500/10
                      blur-3xl
                  "
        />

      </div>

      {/* Main content */}

      <div
        className="
                  relative
                  z-10
                  w-full
                  max-w-2xl
                  text-center
              "
      >

        <div
          className="
                      inline-flex
                      items-center
                      gap-2
                      rounded-full
                      border
                      border-blue-500/20
                      bg-blue-500/10
                      px-4
                      py-2
                      text-xs
                      font-bold
                      uppercase
                      tracking-[0.18em]
                      text-blue-600
                      dark:text-blue-400
                  "
        >

          <span
            className="
                          h-2
                          w-2
                          rounded-full
                          bg-blue-500
                      "
          />

          {academy || teacher

            ? "AB Tech Bridge Academy"

            : "AB Technologies"}

        </div>

        <p
          aria-hidden="true"
          className="
                      mt-8
                      bg-gradient-to-r
                      from-blue-600
                      via-cyan-500
                      to-indigo-500
                      bg-clip-text
                      text-[110px]
                      font-black
                      leading-none
                      tracking-tighter
                      text-transparent
                      sm:text-[160px]
                  "
        >

          404

        </p>

        <h1
          className="
                      mt-5
                      text-3xl
                      font-black
                      tracking-tight
                      sm:text-4xl
                  "
        >

          Page not found

        </h1>

        <p
          className="
                      mx-auto
                      mt-4
                      max-w-lg
                      text-sm
                      leading-7
                      text-slate-500
                      dark:text-slate-400
                      sm:text-base
                  "
        >

          {academy || teacher

            ? (
              "The academic page you are " +
              "trying to access does not exist " +
              "or may have been moved. " +
              "Return to your dashboard to " +
              "continue."
            )

            : (
              "The page you are looking for " +
              "does not exist or may have " +
              "been moved. Explore our website " +
              "or return to your portal."
            )}

        </p>

        <div
          className="
                      mx-auto
                      mt-6
                      max-w-lg
                      break-all
                      rounded-2xl
                      border
                      border-slate-200
                      bg-slate-50
                      px-4
                      py-3
                      text-xs
                      text-slate-500
                      dark:border-white/10
                      dark:bg-white/5
                      dark:text-slate-400
                  "
        >

          Requested page:

          {" "}

          <span
            className="
                          font-mono
                          font-semibold
                          text-slate-700
                          dark:text-slate-200
                      "
          >

            {location.pathname}

          </span>

        </div>

        <div
          className="
                      mt-8
                      flex
                      flex-wrap
                      justify-center
                      gap-3
                  "
        >

          <Link
            to={destination}
            className="
                          inline-flex
                          min-h-[46px]
                          items-center
                          justify-center
                          rounded-xl
                          bg-blue-600
                          px-6
                          py-3
                          text-sm
                          font-bold
                          text-white
                          transition
                          hover:bg-blue-700
                      "
          >

            {destinationLabel}

          </Link>

          <Link
            to={
              academy

                ? ACADEMY_PATHS.EXAMINATIONS

                : teacher

                  ? ACADEMY_PATHS.TEACHER_LIVE_CLASSES

                  : "/portal"
            }
            className="
                          inline-flex
                          min-h-[46px]
                          items-center
                          justify-center
                          rounded-xl
                          border
                          border-slate-200
                          px-6
                          py-3
                          text-sm
                          font-bold
                          text-slate-700
                          transition
                          hover:bg-slate-100
                          dark:border-white/10
                          dark:text-slate-200
                          dark:hover:bg-white/5
                      "
          >

            {academy

              ? "Examination Center"

              : teacher

                ? "Live classes"

                : "Client portal"}

          </Link>

        </div>

      </div>

    </section>

  );
}

// ============================================================
// LEGACY ACADEMY URL REDIRECT
// ============================================================

function LegacyEnrollmentRedirect() {
  const { search, hash } = useLocation();
  return <Navigate replace to={{ pathname: ACADEMY_PATHS.ENROLL, search, hash }} />;
}

function LegacyAcademyRedirect() {

  const location = useLocation();

  const pathname =
    normalizePathname(
      location.pathname
    );

  const suffix =
    pathname.replace(
      /^\/academy/,
      ""
    );

  return (

    <Navigate
      replace
      to={{
        pathname:
          `/portal/academy${suffix}`,

        search:
          location.search,

        hash:
          location.hash,
      }}
    />

  );
}

// ============================================================
// MAIN APPLICATION CONTENT
// ============================================================

function AppContent() {

  const location = useLocation();

  // ========================================================
  // THEME STATE
  // ========================================================

  const [theme, setTheme] =
    useState(getInitialTheme);

  // ========================================================
  // APPLY THEME
  // ========================================================

  useEffect(() => {

    const root =
      document.documentElement;

    const activeTheme =

      theme === "light"

        ? "light"

        : "dark";

    root.classList.toggle(
      "dark",
      activeTheme === "dark"
    );

    root.style.colorScheme =
      activeTheme;

    root.setAttribute(
      "data-theme",
      activeTheme
    );

    try {

      localStorage.setItem(
        THEME_STORAGE_KEY,
        activeTheme
      );

    } catch (error) {

      console.warn(
        "Unable to save theme:",
        error
      );
    }

  }, [theme]);

  // ========================================================
  // NAVIGATION VISIBILITY
  // ========================================================

  const hidePublicNavigation =
    shouldHideNavigation(
      location.pathname
    );

  // ========================================================
  // APPLICATION RENDER
  // ========================================================

  return (

    <div
      className="
              min-h-screen
              w-full
              bg-white
              text-slate-900
              transition-colors
              duration-200
              dark:bg-[#020611]
              dark:text-white
          "
    >

      {/* ================================================
              SCROLL MANAGEMENT
          ================================================ */}

      <ScrollToTop />

      {/* ================================================
              PUBLIC WEBSITE NAVIGATION
          ================================================ */}

      {!hidePublicNavigation && (

        <ABNav
          theme={theme}
          setTheme={setTheme}
        />

      )}

      {/* ================================================
              SEO MANAGEMENT
          ================================================ */}

      <SiteDomainGuard />
      <RouteSEO />

      {/* ================================================
              APPLICATION ROUTES
          ================================================ */}

      <Routes>
        {/* FTA_RECRUITMENT_ROUTES */}
        <Route path="/teacher" element={<TeacherRecruitment />} />
        <Route path="/teacher/register" element={<TeacherRecruitment />} />
        <Route path="/teacher/application" element={<TeacherRecruitment tracking />} />
        <Route path="/teacher/login" element={<AcademyLogin teacherMode />} />

        <Route
            path="/referral"
            element={<PartnerRegistration />}
        />

        <Route
            path="/referral/register"
            element={<PartnerRegistration />}
        />

        <Route
            path="/referral/login"
            element={<AcademyLogin partnerMode={true} />}
        />



        <Route
            path="/portal/academy/referral"
            element={<FinanceWorkspace type="referral" />}
        />

        <Route path="/portal/academy/finance" element={<Navigate to="/portal/academy/director/finance" replace />} />
        <Route path="/portal/academy/director" element={<DirectorWorkspace />} />
        <Route path="/portal/academy/director/profile" element={<DirectorWorkspace />} />
        {/* FTA_EXAM_CENTRE_V1 */}
        <Route path="/portal/academy/director/announcements" element={<DirectorWorkspace/>} />
        <Route path="/portal/academy/director/examinations" element={<DirectorWorkspace />} />
        <Route
          path="/portal/academy/director/tuition"
          element={<DirectorWorkspace />}
        />

<Route
  path="/portal/academy/director/curriculum"
  element={<DirectorWorkspace />}
/>
<Route path="/portal/academy/director/professional" element={<DirectorWorkspace/>}/>

        <Route path="/portal/academy/director/finance" element={<DirectorWorkspace />} />
<Route path="/portal/academy/director/approvals" element={<DirectorWorkspace />} />
<Route path="/portal/academy/director/students" element={<DirectorWorkspace />} />
<Route path="/portal/academy/director/teachers" element={<DirectorWorkspace />} />
<Route path="/portal/academy/director/appointments" element={<DirectorWorkspace />} />
<Route path="/portal/academy/director/timetable" element={<DirectorWorkspace />} />



        <Route path="/academy/director/login" element={<AcademyLogin directorMode />} />


        <Route path="/portal/academy/professional" element={<ProfessionalWorkspace />} />

        <Route
            path="/portal/academy/professional/project"
            element={<ProfessionalWorkspace />}
        />

{/* FTA_GRADUATION_ROUTE_V1 */}
<Route
            path="/portal/academy/professional/graduation"
            element={<ProfessionalWorkspace />}
        />


        <Route
            path="/portal/academy/professional/results"
            element={<ProfessionalWorkspace />}
        />
        <Route
            path="/portal/academy/professional/final-examination"
            element={<ProfessionalWorkspace />}
        />
        <Route path="/portal/academy/professional/lessons/:lessonId" element={<ProfessionalWorkspace />} />

        {/* ============================================
                  HOME
              ============================================ */}

        <Route
          path="/"
          element={<Home />}
        />

        {/* ============================================
                  SERVICES
              ============================================ */}

        <Route
          path="/services/hardware-procurement"
          element={<HardwareProcurement />}
        />

        <Route
          path="/services/networking"
          element={<Networking />}
        />

        <Route
          path="/services/software-solutions"
          element={<SoftwareSolutions />}
        />

        <Route
          path="/services/security-communications"
          element={<SecurityCommunications />}
        />

        <Route
          path="/services/corporate-procurement"
          element={<CorporateProcurement />}
        />

        <Route
          path="/services/cloud-managed-it"
          element={<CloudManaged />}
        />

        <Route
          path="/services/ai-automation"
          element={<AiAutomation />}
        />

        <Route
          path="/services/it-deployment-support"
          element={<ITDeploymentSupport />}
        />

        {/* ============================================
                  PROCUREMENT TRACKING
              ============================================ */}

        <Route
          path="/track-procurement"
          element={<ProcurementTracking />}
        />

        {/* ============================================
                  PUBLIC PROCUREMENT
              ============================================ */}

        <Route
          path="/procurement/institutional"
          element={<Institutional />}
        />

        <Route
          path="/procurement/suppliers"
          element={<Suppliers />}
        />

        <Route
          path="/procurement/verification"
          element={<Verification />}
        />

        <Route
          path="/procurement/hardware"
          element={<Hardware />}
        />

        <Route
          path="/procurement/international"
          element={<International />}
        />

        <Route
          path="/procurement/quotations"
          element={<Quotations />}
        />

        <Route
          path="/procurement/logistics"
          element={<Logistic />}
        />

        {/* ============================================
                  SOLUTIONS
              ============================================ */}

        <Route
          path="/solutions/software"
          element={<Software />}
        />

        <Route
          path="/solutions/cloud-infrastructure"
          element={<Cloud />}
        />

        <Route
          path="/solutions/ai"
          element={<Ai />}
        />

        <Route
          path="/solutions/communications"
          element={<Communications />}
        />

        <Route
          path="/solutions/business-systems"
          element={<BusinessSystems />}
        />

        <Route
          path="/solutions/automation"
          element={<Automation />}
        />

        <Route
          path="/solutions/security"
          element={<Security />}
        />

        <Route
          path="/solutions/managed-it"
          element={<ManagedIt />}
        />

        {/* ============================================
                  INDUSTRIES
              ============================================ */}

        <Route
          path="/industries/business"
          element={<Business />}
        />

        <Route
          path="/industries/healthcare"
          element={<Healthcare />}
        />

        <Route
          path="/industries/government"
          element={<Government />}
        />

        <Route
          path="/industries/retail"
          element={<Retail />}
        />

        <Route
          path="/industries/education"
          element={<Education />}
        />

        <Route
          path="/industries/manufacturing"
          element={<Manufacturing />}
        />

        <Route
          path="/industries/ngos"
          element={<Ngos />}
        />

        <Route
          path="/industries/startups"
          element={<Startups />}
        />

        {/* ============================================
                  ABOUT
              ============================================ */}

        <Route
          path="/about/who-we-are"
          element={<Who />}
        />

        <Route
          path="/about/why-choose-us"
          element={<Why />}
        />

        <Route
          path="/about/capabilities"
          element={<Capabilities />}
        />

        <Route
          path="/about/partners"
          element={<Partners />}
        />

        <Route
          path="/about/approach"
          element={<Approach />}
        />

        {/* ============================================
                  RESOURCES
              ============================================ */}

        <Route
          path="/resources/buying-guides"
          element={<BuyingGuides />}
        />

        <Route
          path="/resources/procurement-guides"
          element={<ProcurementGuides />}
        />

        <Route
          path="/resources/case-studies"
          element={<CaseStudies />}
        />

        <Route
          path="/resources/technology-insights"
          element={<TechnologyInsights />}
        />

        <Route
          path="/resources/faqs"
          element={<Faqs />}
        />

        <Route
          path="/resources/blog"
          element={<Blog />}
        />

        <Route
          path="/resources/learning"
          element={<Learning />}
        />

        {/* ============================================
                  CONTACT / SUPPORT
              ============================================ */}

        <Route
          path="/contact"
          element={<Contact />}
        />

        <Route
          path="/support"
          element={<Support />}
        />

        <Route
          path="/support/ai"
          element={<AI />}
        />

        {/* ============================================
                  AB TECH BRIDGE ACADEMY

                  PUBLIC REGISTRATION AND ENROLLMENT
              ============================================ */}

        <Route
          path="/academy/register"
          element={
    <AcademyGuestGuard>
        <StudentRegistration />
    </AcademyGuestGuard>
}
        />
        <Route
          path="/academy/login"
          element={
    <AcademyGuestGuard>
        <AcademyLogin />
    </AcademyGuestGuard>
}
        />
        

        <Route path="/verify-document" element={<DocumentVerification />} />

        <Route path="/academy/enroll" element={<StudentEnrollment />} />
        <Route path="/portal/academy/enroll" element={<LegacyEnrollmentRedirect />} />

        <Route
          path="/enroll"
          element={<LegacyEnrollmentRedirect />}
        />

        {/* ============================================
                  AB TECH BRIDGE ACADEMY

                  STUDENT PORTAL

                  IMPORTANT:

                  Every student academic page is nested
                  inside AcademyLayout.

                  Do not close this parent route until
                  all student routes have been declared.
              ============================================ */}

        {/* STANDALONE FULL-WIDTH LESSON WORKSPACE */}
        <Route
          path="/portal/academy/lessons/:lessonId"
          element={<StudentLessonPage />}
        />

        <Route
          path="/portal/academy"
          element={<AcademyLayout />}
        >
          <Route path="profile" element={<AcademyProfile />} />
          <Route path="classrooms" element={<StudentSchedule classrooms />} />
          <Route path="timetable" element={<StudentSchedule />} />
          <Route path="faculty" element={<StudentFaculty />} />

          {/* ========================================
                      STUDENT DASHBOARD

                      /portal/academy
                  ======================================== */}

          <Route
            index
            element={<AcademyDashboard />}
          />

          <Route
            path="tuition"
            element={<AcademyTuition />}
          />
        <Route
            path="promotion-enrollment"
            element={<AcademyPromotionEnrollment />}
        />


          {/* ========================================
                      DASHBOARD ALIAS

                      /portal/academy/dashboard
                  ======================================== */}

          <Route
            path="dashboard"
            element={
              <Navigate
                to="/portal/academy"
                replace
              />
            }
          />

          {/* ========================================
                      ALL ACADEMIC LESSONS

                      /portal/academy/lessons
                  ======================================== */}

          <Route
            path="lessons"
            element={<AcademyLessons />}
          />

          {/* ========================================
                      INDIVIDUAL STUDENT LESSON

                      /portal/academy/lessons/:lessonId
                  ======================================== */}


          <Route
            path="specialization"
            element={<FormSpecialization />}
          />

          {/* ========================================
                      OFFICIAL ASSESSMENT ENGINE

                      Handles:
                      - Lesson quizzes
                      - Assignments
                      - Class tests
                      - Midterm tests
                      - End-of-term examinations
                      - Overall Form examinations
                      - Examination resits

                      /portal/academy/assessments/:assessmentId
                  ======================================== */}
          <Route
            path="assessments/:assessmentId"
            element={<StudentAssessmentPageForm1Practical />}
          />

          {/* ========================================
                      ASSESSMENT CENTER ALIAS

                      /portal/academy/assessments

                      Redirects to Examination Center.
                  ======================================== */}

          <Route
            path="assessments"
            element={
              <Navigate
                to="/portal/academy/examinations"
                replace
              />
            }
          />

          {/* ========================================
                      OFFICIAL EXAMINATION CENTER

                      THIS FIXES YOUR BLANK PAGE.

                      /portal/academy/examinations

                      Handles:
                      - Midterm tests
                      - First Term examination
                      - Second Term examination
                      - Third Term examination
                      - Overall Form examination
                      - Examination eligibility
                      - Resit availability
                      - Official academic marks
                      - Promotion information
                  ======================================== */}

          <Route
            path="examinations"
            element={
              <StudentExaminationsPage />
            }
          />


          {/* ========================================
                      EXAMINATIONS ALIAS

                      /portal/academy/exams
                  ======================================== */}

          <Route
            path="exams"
            element={
              <Navigate
                to="/portal/academy/examinations"
                replace
              />
            }
          />

          {/* ========================================
                      ACADEMIC RESULTS ALIAS

                      Until a dedicated results page is
                      implemented, display the academic
                      dashboard.

                      /portal/academy/results
                  ======================================== */}

          <Route
            path="results"
            element={
              <Navigate
                to="/portal/academy"
                replace
              />
            }
          />

          {/* ========================================
                      MAIN PRACTICAL LABORATORY DASHBOARD

                      /portal/academy/practical-labs

                      Practical labs remain independent
                      of official academic grading.
                  ======================================== */}

          <Route
            path="practical-labs"
            element={
              <StudentPracticalLabsPage />
            }
          />
          {/* ========================================
                      DEDICATED TERM LABORATORY

                      /portal/academy/practical-labs/terms/:termId
                  ======================================== */}

          <Route
            path="practical-labs/terms/:termId"
            element={
              <StudentTermLaboratory />
            }
          />

          {/* ========================================
                      TERM LABORATORY EXERCISE WORKSPACE

                      /portal/academy/practical-labs/terms/:termId/exercises/:exerciseId
                  ======================================== */}

          <Route
            path="practical-labs/terms/:termId/exercises/:exerciseId"
            element={
              <StudentTermLaboratory />
            }
          />

          {/* ========================================
                      EXISTING INDIVIDUAL LAB ENGINE

                      /portal/academy/labs/:exerciseId
                  ======================================== */}

          <Route
            path="labs/:exerciseId"
            element={<StudentLabPage />}
          />

          {/* ========================================
                      LABORATORY DASHBOARD ALIAS

                      /portal/academy/labs
                  ======================================== */}

          <Route
            path="labs"
            element={
              <Navigate
                to="/portal/academy/practical-labs"
                replace
              />
            }
          />

          {/* ========================================
                      STUDENT ACADEMY NOT FOUND
                  ======================================== */}

          <Route
            path="*"
            element={
              <NotFoundPage
                academy
              />
            }
          />

        </Route>

        {/* ============================================
                  AB TECH BRIDGE ACADEMY

                  TEACHER PORTAL

                  Separate teacher layout.

                  Do not place teacher routes inside
                  the student AcademyLayout.
              ============================================ */}

        <Route
          path="/portal/academy/teacher"
          element={
            <TeacherAcademyLayout />
          }
        >
          <Route path="profile" element={<TeacherProfile />} />
          <Route path="timetable" element={<TeacherTimetable />} />


          {/* ========================================
                      TEACHER DASHBOARD

                      /portal/academy/teacher
                  ======================================== */}

          <Route
            index
            element={
              <TeacherAcademyDashboard />
            }
          />

          {/* ========================================
                      TEACHER DASHBOARD ALIAS
                  ======================================== */}

          <Route
            path="dashboard"
            element={
              <Navigate
                to="/portal/academy/teacher"
                replace
              />
            }
          />

          {/* ========================================
                      TEACHER LIVE CLASSES

                      /portal/academy/teacher/live-classes
                  ======================================== */}

          <Route
            path="earnings"
            element={<FinanceWorkspace type="teacher" />}
          />

          <Route
            path="live-classes"
            element={
              <UnifiedTeacherLiveClasses />
            }
          />

          {/* ========================================
                      TEACHER NOT FOUND
                  ======================================== */}

          <Route
            path="*"
            element={
              <NotFoundPage
                teacher
              />
            }
          />

        </Route>

        {/* ============================================
                  LEGACY ACADEMY REDIRECTS

                  These preserve older links that
                  incorrectly used /academy instead
                  of /portal/academy.

                  Registration remains public; legacy enrollment links
                  redirect to the student portal.
              ============================================ */}

        <Route
          path="/academy"
          element={
            <Navigate
              to="/portal/academy"
              replace
            />
          }
        />

        <Route
          path="/academy/dashboard"
          element={
            <Navigate
              to="/portal/academy"
              replace
            />
          }
        />

        <Route
          path="/academy/lessons"
          element={
            <LegacyAcademyRedirect />
          }
        />

        <Route
          path="/academy/lessons/:lessonId"
          element={
            <LegacyAcademyRedirect />
          }
        />

        <Route
          path="/academy/assessments"
          element={
            <LegacyAcademyRedirect />
          }
        />

        <Route
          path="/academy/assessments/:assessmentId"
          element={
            <LegacyAcademyRedirect />
          }
        />

        <Route
          path="/academy/examinations"
          element={
            <LegacyAcademyRedirect />
          }
        />

        <Route
          path="/academy/exams"
          element={
            <Navigate
              to="/portal/academy/examinations"
              replace
            />
          }
        />

        <Route
          path="/academy/labs/:exerciseId"
          element={
            <LegacyAcademyRedirect />
          }
        />

        <Route
          path="/academy/practical-labs/*"
          element={
            <LegacyAcademyRedirect />
          }
        />

        {/* ============================================
                  CLIENT PROPOSAL

                  PUBLIC TOKEN ACCESS
              ============================================ */}

        <Route
          path="/proposals/:publicToken"
          element={<ClientProposal />}
        />

        {/* ============================================
                  CLIENT PORTAL
              ============================================ */}

        <Route
          path="/portal"
          element={<PortalLogin />}
        />

        <Route
          path="/portal/dashboard"
          element={<ClientDashboard />}
        />

        {/* ============================================
                  CLIENT PROJECTS
              ============================================ */}

        <Route
          path="/portal/projects"
          element={<Project />}
        />

        <Route
          path="/portal/projects/:projectId"
          element={<ProjectWorkspace />}
        />

        {/* ============================================
                  STAFF PROJECTS
              ============================================ */}

        <Route
          path="/portal/staffprojects"
          element={<StaffProjects />}
        />

        {/* ============================================
                  CLIENT PROCUREMENT PROPOSAL

                  Preserve your existing /proects/
                  route for compatibility.
              ============================================ */}

        <Route
          path="/portal/proects/:projectId"
          element={
            <ClientProcurementProposal />
          }
        />

        {/* Correctly spelled alternative */}

        <Route
          path="/portal/projects/:projectId/proposal"
          element={
            <ClientProcurementProposal />
          }
        />

        {/* ============================================
                  CLIENT PROCUREMENT
              ============================================ */}

        <Route
          path="/portal/procurement"
          element={<ProcurementList />}
        />

        {/* ============================================
                  DYNAMIC PUBLIC PROCUREMENT DETAILS
              ============================================ */}

        <Route
          path="/procurement/:publicToken"
          element={<ProcurementDetails />}
        />

        {/* ============================================
                  STAFF PROCUREMENT
              ============================================ */}

        <Route
          path="/staff/procurement"
          element={<StaffProcurement />}
        />

        {/* ============================================
                  PAYMENT CALLBACK
              ============================================ */}

        <Route
          path="/payment/callback"
          element={<PaymentCallback />}
        />

        <Route
          path="/academy/payment/callback"
          element={<AcademyPaymentCallback />}
        />

        {/* ============================================
                  PAYMENT HISTORY
              ============================================ */}

        <Route
          path="/portal/payments"
          element={<PaymentHistory />}
        />

        {/* ============================================
                  INDIVIDUAL PAYMENT DETAILS
              ============================================ */}

        <Route
          path="/portal/projects/:projectId/payments/:paymentId"
          element={<PaymentDetail />}
        />

        {/* ============================================
                  GLOBAL NOT FOUND

                  Prevents blank pages when a URL
                  does not match any route.
              ============================================ */}

        <Route
          path="*"
          element={<NotFoundPage />}
        />

      </Routes>

    </div>

  );
}

// ============================================================
// ROOT APPLICATION
// ============================================================

function App() {

  return <AppContent />;

}

export default App;
