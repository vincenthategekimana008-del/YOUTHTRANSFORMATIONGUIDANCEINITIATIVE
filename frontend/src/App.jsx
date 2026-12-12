import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';

const Placeholder = ({ title }) => (
  <div className="max-w-7xl mx-auto px-4 py-20">
    <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">{title}</h1>
    <p className="text-gray-600 dark:text-gray-400">
      This page is coming soon. The route is wired - the content is the next pass.
    </p>
  </div>
);

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-900">
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<Placeholder title="About YTGP" />} />
          <Route path="/journey" element={<Placeholder title="Transformation Journey" />} />
          <Route path="/programs" element={<Placeholder title="Our Programs" />} />
          <Route path="/projects" element={<Placeholder title="Projects" />} />
          <Route path="/news" element={<Placeholder title="News & Stories" />} />
          <Route path="/partners" element={<Placeholder title="Partners" />} />
          <Route path="/contact" element={<Placeholder title="Contact Us" />} />
          <Route path="*" element={<Placeholder title="404 - Page Not Found" />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}