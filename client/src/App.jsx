import { Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import PublicLayout from '@/components/layout/PublicLayout';
import MemberLayout from '@/components/layout/MemberLayout';
import AdminLayout from '@/components/layout/AdminLayout';
import { RequireAuth, RequireGuest } from '@/components/layout/guards';
import { Spinner } from '@/components/ui/primitives';
import FloatingWhatsApp from '@/components/marketing/FloatingWhatsApp';
import ErrorBoundary from '@/components/ErrorBoundary';
import { lazyWithRetry as lazy } from '@/lib/lazyWithRetry';

// Public
const Home = lazy(() => import('@/pages/Home'));
const Plans = lazy(() => import('@/pages/Plans'));
const Network = lazy(() => import('@/pages/Network'));
const Services = lazy(() => import('@/pages/Services'));
const ServiceDetail = lazy(() => import('@/pages/ServiceDetail'));
const About = lazy(() => import('@/pages/About'));
const Contact = lazy(() => import('@/pages/Contact'));
const Faq = lazy(() => import('@/pages/Faq'));
const SavingsCalculator = lazy(() => import('@/pages/SavingsCalculator'));
const Careers = lazy(() => import('@/pages/Careers'));
const Blog = lazy(() => import('@/pages/Blog'));
const BlogPost = lazy(() => import('@/pages/BlogPost'));
const Verify = lazy(() => import('@/pages/Verify'));
const NotFound = lazy(() => import('@/pages/NotFound'));

// Legal
const Terms = lazy(() => import('@/pages/legal/Terms'));
const Privacy = lazy(() => import('@/pages/legal/Privacy'));
const RefundPolicy = lazy(() => import('@/pages/legal/RefundPolicy'));
const CancellationPolicy = lazy(() => import('@/pages/legal/CancellationPolicy'));
const CookiePolicy = lazy(() => import('@/pages/legal/CookiePolicy'));
const Disclaimer = lazy(() => import('@/pages/legal/Disclaimer'));
const GrievanceRedressal = lazy(() => import('@/pages/legal/GrievanceRedressal'));
const ShippingPolicy = lazy(() => import('@/pages/legal/ShippingPolicy'));

// Auth
const Register = lazy(() => import('@/pages/auth/Register'));
const Login = lazy(() => import('@/pages/auth/Login'));
const VerifyOtp = lazy(() => import('@/pages/auth/VerifyOtp'));
const ForgotPassword = lazy(() => import('@/pages/auth/ForgotPassword'));
const Activate = lazy(() => import('@/pages/auth/Activate'));
const AuthCallback = lazy(() => import('@/pages/auth/AuthCallback'));

// Member
const MemberDashboard = lazy(() => import('@/pages/account/Dashboard'));
const MyCard = lazy(() => import('@/pages/account/MyCard'));
const Family = lazy(() => import('@/pages/account/Family'));
const Profile = lazy(() => import('@/pages/account/Profile'));
const MemberOrders = lazy(() => import('@/pages/account/Orders'));
const Checkout = lazy(() => import('@/pages/account/Checkout'));

// Admin
const AdminDashboard = lazy(() => import('@/pages/admin/Dashboard'));
const AdminMembers = lazy(() => import('@/pages/admin/Members'));
const AdminMemberDetail = lazy(() => import('@/pages/admin/MemberDetail'));
const AdminPlans = lazy(() => import('@/pages/admin/Plans'));
const AdminOrders = lazy(() => import('@/pages/admin/Orders'));
const AdminEnquiries = lazy(() => import('@/pages/admin/Enquiries'));
const AdminPartners = lazy(() => import('@/pages/admin/Partners'));
const AdminCardDesigns = lazy(() => import('@/pages/admin/CardDesigns'));
const AdminLeadership = lazy(() => import('@/pages/admin/Leadership'));

function PageLoader() {
  return <div className="grid min-h-[60vh] place-items-center"><Spinner className="h-8 w-8" /></div>;
}

export default function App() {
  return (
    <ErrorBoundary>
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public site */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/plans" element={<Plans />} />
          <Route path="/network" element={<Network />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:slug" element={<ServiceDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/savings-calculator" element={<SavingsCalculator />} />
          <Route path="/careers" element={<Careers />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/verify" element={<Verify />} />
          <Route path="/verify/:token" element={<Verify />} />
          {/* Legal */}
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/refund-policy" element={<RefundPolicy />} />
          <Route path="/cancellation-policy" element={<CancellationPolicy />} />
          <Route path="/cookie-policy" element={<CookiePolicy />} />
          <Route path="/disclaimer" element={<Disclaimer />} />
          <Route path="/grievance-redressal" element={<GrievanceRedressal />} />
          <Route path="/shipping-policy" element={<ShippingPolicy />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Auth (guests only) */}
        <Route path="/register" element={<RequireGuest><Register /></RequireGuest>} />
        <Route path="/login" element={<RequireGuest><Login /></RequireGuest>} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/activate" element={<Activate />} />
        <Route path="/auth/callback" element={<AuthCallback />} />

        {/* Checkout — public: guests buy without logging in (account is created
            on payment, then they verify themselves to access the dashboard). */}
        <Route path="/checkout/:planId" element={<Checkout />} />

        {/* Member area */}
        <Route path="/account" element={<RequireAuth><MemberLayout /></RequireAuth>}>
          <Route index element={<MemberDashboard />} />
          <Route path="card" element={<MyCard />} />
          <Route path="family" element={<Family />} />
          <Route path="profile" element={<Profile />} />
          <Route path="orders" element={<MemberOrders />} />
        </Route>

        {/* Admin */}
        <Route path="/admin" element={<RequireAuth admin><AdminLayout /></RequireAuth>}>
          <Route index element={<AdminDashboard />} />
          <Route path="members" element={<AdminMembers />} />
          <Route path="members/:id" element={<AdminMemberDetail />} />
          <Route path="plans" element={<AdminPlans />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="enquiries" element={<AdminEnquiries />} />
          <Route path="partners" element={<AdminPartners />} />
          <Route path="card-designs" element={<AdminCardDesigns />} />
          <Route path="leadership" element={<AdminLeadership />} />
        </Route>
      </Routes>
      <FloatingWhatsApp />
    </Suspense>
    </ErrorBoundary>
  );
}
