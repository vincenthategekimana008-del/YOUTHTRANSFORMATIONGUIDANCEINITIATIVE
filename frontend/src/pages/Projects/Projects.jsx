import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, MapPin, Calendar, Users, Target,
  FolderKanban, Loader2, AlertCircle, Heart
} from 'lucide-react';

const STATUS_FILTERS = ['ALL', 'ACTIVE', 'COMPLETED', 'PLANNED', 'ARCHIVED'];

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeStatus, setActiveStatus] = useState('ALL');

  useEffect(() => {
    const base = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
    fetch(`${base}/projects`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setProjects(data);
        else setError('Unable to load projects');
      })
      .catch(() => setError('Unable to load projects'))
      .finally(() => setLoading(false));
  }, []);

  const filtered =
    activeStatus === 'ALL'
      ? projects
      : projects.filter((p) => p.status === activeStatus);

  const statusStyles = {
    ACTIVE: { label: 'Active', bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-700 dark:text-emerald-300' },
    COMPLETED: { label: 'Completed', bg: 'bg-sky-100 dark:bg-sky-900/30', text: 'text-sky-700 dark:text-sky-300' },
    PLANNED: { label: 'Planned', bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-700 dark:text-amber-300' },
    ARCHIVED: { label: 'Archived', bg: 'bg-gray-100 dark:bg-slate-700', text: 'text-gray-600 dark:text-gray-400' },
  };

  return (
    <>
      {/* HERO */}
      <section className="relative bg-gradient-to-br from-sky-600 via-sky-700 to-sky-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_70%_30%,_white,_transparent_60%)]" />
        <div className="relative max-w-7xl mx-auto px-4 py-20 md:py-28">
          <div className="max-w-3xl">
            <div className="text-xs font-bold text-sky-200 tracking-widest mb-3 uppercase">
              Our Projects
            </div>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
              Turning Transformation<br className="hidden md:inline" /> into Action
            </h1>
            <p className="text-lg text-sky-50 mb-8">
              YTGP projects bring our transformation model into real schools with real
              students. Each project is structured, documented, and designed to create
              measurable personal growth and community impact.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#projects-grid"
                className="inline-flex items-center gap-2 bg-white text-sky-700 px-6 py-3 rounded-lg font-semibold hover:bg-sky-50 transition"
              >
                Explore Projects
                <ArrowRight className="w-5 h-5" />
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-sky-700 transition"
              >
                Partner With Us
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="max-w-7xl mx-auto px-4 -mt-12 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Active Projects', value: projects.filter((p) => p.status === 'ACTIVE').length, icon: 'target' },
            { label: 'Completed', value: projects.filter((p) => p.status === 'COMPLETED').length, icon: 'check-circle' },
            { label: 'Planned', value: projects.filter((p) => p.status === 'PLANNED').length, icon: 'calendar-clock' },
            { label: 'Total Projects', value: projects.length, icon: 'folder-kanban' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-gray-100 dark:border-slate-700 shadow-sm">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</span>
                <i className={`lucide lucide-${stat.icon} text-sky-500`} />
              </div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</div>
            </div>
          ))}
        </div>
      </section>

      {/* FILTER + GRID */}
      <section id="projects-grid" className="max-w-7xl mx-auto px-4 py-16">
        <div className="flex flex-wrap gap-2 justify-center mb-10">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              onClick={() => setActiveStatus(status)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                activeStatus === status
                  ? 'bg-sky-500 text-white'
                  : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700'
              }`}
            >
              {status === 'ALL' ? 'All Projects' : status.charAt(0) + status.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        {loading && (
          <div className="flex items-center justify-center py-16 text-gray-500 dark:text-gray-400">
            <Loader2 className="w-6 h-6 animate-spin mr-2" />
            Loading projects...
          </div>
        )}

        {error && (
          <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-xl p-6 flex items-center gap-3 max-w-2xl mx-auto">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            <p className="text-red-800 dark:text-red-200">{error}</p>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-sky-100 dark:bg-sky-900/30 text-sky-600 flex items-center justify-center mx-auto mb-4">
              <FolderKanban className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              {activeStatus === 'ALL' ? 'No projects yet' : `No ${activeStatus.toLowerCase()} projects`}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
              {activeStatus === 'ALL'
                ? 'Projects will be published here as they launch. Check back soon, or contact us to learn more.'
                : `Try another status filter, or check back when ${activeStatus.toLowerCase()} projects are published.`}
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link to="/contact" className="inline-flex items-center gap-2 bg-sky-500 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-sky-600 transition">
                Contact YTGP
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                onClick={() => setActiveStatus('ALL')}
                className="inline-flex items-center gap-2 border-2 border-sky-500 text-sky-600 px-5 py-2.5 rounded-lg font-semibold hover:bg-sky-50 transition"
              >
                Show All Projects
              </button>
            </div>
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((project) => {
              const style = statusStyles[project.status] || statusStyles.ARCHIVED;
              return (
                <Link
                  key={project.id}
                  to={`/projects/${project.slug}`}
                  className="group bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-gray-100 dark:border-slate-700 hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col"
                >
                  {project.cover_image ? (
                    <div className="h-44 overflow-hidden bg-gray-100 dark:bg-slate-700">
                      <img
                        src={project.cover_image}
                        alt={project.title_en}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                    </div>
                  ) : (
                    <div className="h-44 bg-gradient-to-br from-sky-500 via-sky-600 to-sky-800 flex items-center justify-center">
                      <FolderKanban className="w-16 h-16 text-white/30" />
                    </div>
                  )}

                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 mb-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${style.bg} ${style.text}`}>
                        {style.label}
                      </span>
                    </div>

                    <h2 className="font-bold text-lg text-gray-900 dark:text-white mb-2 line-clamp-2 group-hover:text-sky-600 transition-colors">
                      {project.title_en}
                    </h2>

                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-3 flex-1">
                      {project.summary_en || 'Project details will be published soon.'}
                    </p>

                    <div className="space-y-1.5 text-xs text-gray-500 dark:text-gray-400 mb-4">
                      {project.location && (
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-sky-500" />
                          {project.location}
                        </div>
                      )}
                      {project.starts_on && (
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-sky-500" />
                          {new Date(project.starts_on).toLocaleDateString('en-GB', {
                            month: 'short',
                            year: 'numeric',
                          })}
                        </div>
                      )}
                      {project.beneficiaries && (
                        <div className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-sky-500" />
                          <span className="truncate">{project.beneficiaries}</span>
                        </div>
                      )}
                    </div>

                    <span className="inline-flex items-center gap-1 text-sky-600 font-semibold text-sm group-hover:gap-2 transition-all">
                      View project
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* WHY PROJECTS MATTER */}
      <section className="bg-gray-50 dark:bg-slate-800/50 py-20">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-sky-100 dark:bg-sky-900/30 text-sky-600 mb-6">
            <Target className="w-8 h-8" />
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Why projects matter
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-3xl mx-auto mb-8">
            Each project is a structured intervention. Students don't just hear ideas — they
            practice them through school-based activities, mentorship, and community contribution.
            Projects are how transformation becomes real.
          </p>
          <div className="grid md:grid-cols-3 gap-4 max-w-3xl mx-auto">
            {[
              { title: 'Structured', body: 'Every project is built on the 12-module curriculum.' },
              { title: 'Documented', body: 'Activities, attendance, and outcomes are recorded.' },
              { title: 'Measurable', body: 'Progress is tracked to show real student growth.' },
            ].map((item) => (
              <div key={item.title} className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-100 dark:border-slate-700">
                <div className="font-bold text-gray-900 dark:text-white mb-1">{item.title}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">{item.body}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-emerald-500 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Heart className="w-12 h-12 mx-auto mb-4" />
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Help us launch the next project
          </h2>
          <p className="text-lg text-emerald-50 mb-8 max-w-2xl mx-auto">
            Every project needs partners, mentors, and supporters. If you can offer a school,
            funding, expertise, or time — there's a place for you.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/contact" className="inline-flex items-center gap-2 bg-white text-emerald-600 px-6 py-3 rounded-lg font-semibold hover:bg-emerald-50 transition">
              Get in Touch
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/donate" className="inline-flex items-center gap-2 border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-emerald-600 transition">
              Support YTGP
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}