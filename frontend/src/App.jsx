import { Routes, Route, Outlet } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';

// Public pages
import Home from './pages/Home';
import About from './pages/About/About';
import TransformationJourney from './pages/TransformationJourney/TransformationJourney';
import Programs from './pages/Programs/Programs';
import Projects from './pages/Projects/Projects';
import News from './pages/News/News';
import Partners from './pages/Partners/Partners';
import BecomePartner from './pages/Partners/BecomePartner';
import Contact from './pages/Contact/Contact';
import Donate from './pages/Donate/Donate';

// Auth pages
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import ForgotPassword from './pages/Auth/ForgotPassword';
import ResetPassword from './pages/Auth/ResetPassword';

// Admin pages
import AdminDashboard from './pages/Admin/Dashboard';
import AdminSocialMedia from './pages/Admin/SocialMedia';
import AdminMessages from './pages/Admin/Messages';
import AdminSchools from './pages/Admin/Schools';
import AdminStudents from './pages/Admin/Students';
import AdminUsers from './pages/Admin/Users';
import AdminProfile from './pages/Admin/Profile';
import AdminSettings from './pages/Admin/Settings';
import AdminNewsletter from './pages/Admin/Newsletter';

function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-900">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Public site — Header + Footer */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/journey" element={<TransformationJourney />} />
        <Route path="/programs" element={<Programs />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/news" element={<News />} />
        <Route path="/partners" element={<Partners />} />
        <Route path="/become-a-partner" element={<BecomePartner />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/donate" element={<Donate />} />
      </Route>

      {/* Auth pages — standalone (no Header/Footer) */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Admin area — each page provides its own AdminLayout */}
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/admin/social-media" element={<AdminSocialMedia />} />
      <Route path="/admin/messages" element={<AdminMessages />} />
      <Route path="/admin/schools" element={<AdminSchools />} />
      <Route path="/admin/students" element={<AdminStudents />} />
      <Route path="/admin/users" element={<AdminUsers />} />
      <Route path="/admin/profile" element={<AdminProfile />} />
      <Route path="/admin/settings" element={<AdminSettings />} />
      <Route path="/admin/newsletter" element={<AdminNewsletter />} />
    </Routes>
  );
}