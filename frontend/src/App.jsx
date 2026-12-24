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
import NewsDetail from './pages/News/NewsDetail';
import Events from './pages/Events/Events';
import EventDetail from './pages/Events/EventDetail';
import Partners from './pages/Partners/Partners';
import BecomePartner from './pages/Partners/BecomePartner';
import Contact from './pages/Contact/Contact';
import Donate from './pages/Donate/Donate';
import Resources from './pages/Resources/Resources';
import ResourceDetail from './pages/Resources/ResourceDetail';
import CoFounders from './pages/CoFounders/CoFounders';
import CoFounderDetail from './pages/CoFounders/CoFounderDetail';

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
import AdminStudentDetail from './pages/Admin/StudentDetail';
import AdminGroups from './pages/Admin/Groups';
import AdminMentors from './pages/Admin/Mentors';
import AdminUsers from './pages/Admin/Users';
import AdminProfile from './pages/Admin/Profile';
import AdminSettings from './pages/Admin/Settings';
import AdminNewsletter from './pages/Admin/Newsletter';
import AdminNews from './pages/Admin/News';
import AdminEvents from './pages/Admin/Events';
import AdminGeographic from './pages/Admin/Geographic';
import AdminResources from './pages/Admin/Resources';
import AdminCoFounders from './pages/Admin/CoFounders';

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
      {/* Public site — with Header + Footer */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/journey" element={<TransformationJourney />} />
        <Route path="/programs" element={<Programs />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/resources" element={<Resources />} />
        <Route path="/resources/:slug" element={<ResourceDetail />} />
        <Route path="/team" element={<CoFounders />} />
        <Route path="/team/:slug" element={<CoFounderDetail />} />
        {/* Legacy aliases for existing co-founder links */}
        <Route path="/co-founders" element={<CoFounders />} />
        <Route path="/co-founders/:slug" element={<CoFounderDetail />} />
        <Route path="/news" element={<News />} />
        <Route path="/news/:slug" element={<NewsDetail />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/:slug" element={<EventDetail />} />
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
      <Route path="/admin/schools" element={<AdminSchools />} />
      <Route path="/admin/students" element={<AdminStudents />} />
      <Route path="/admin/students/:id" element={<AdminStudentDetail />} />
      <Route path="/admin/groups" element={<AdminGroups />} />
      <Route path="/admin/mentors" element={<AdminMentors />} />
      <Route path="/admin/users" element={<AdminUsers />} />
      <Route path="/admin/messages" element={<AdminMessages />} />
      <Route path="/admin/newsletter" element={<AdminNewsletter />} />
      <Route path="/admin/news" element={<AdminNews />} />
      <Route path="/admin/events" element={<AdminEvents />} />
      <Route path="/admin/social-media" element={<AdminSocialMedia />} />
      <Route path="/admin/resources" element={<AdminResources />} />
      <Route path="/admin/co-founders" element={<AdminCoFounders />} />
      <Route path="/admin/profile" element={<AdminProfile />} />
      <Route path="/admin/settings" element={<AdminSettings />} />

      {/* Geographic hierarchy */}
      <Route path="/admin/geo/provinces" element={<AdminGeographic />} />
      <Route path="/admin/geo/districts" element={<AdminGeographic />} />
      <Route path="/admin/geo/sectors" element={<AdminGeographic />} />
      <Route path="/admin/geo/cells" element={<AdminGeographic />} />
      <Route path="/admin/geo/villages" element={<AdminGeographic />} />
    </Routes>
  );
}