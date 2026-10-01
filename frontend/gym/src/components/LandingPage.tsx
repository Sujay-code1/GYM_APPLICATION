import React from "react";
import { Link } from "react-router-dom";
import { Dumbbell, Calendar, Users, BarChart, CreditCard, Cpu, ShieldCheck, Moon, Sun } from "lucide-react";
import dashboardDemo from '../assets/100543-video-720.mp4';
import { useTheme } from "../hooks/useTheme";

const LandingPage = () => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gradient-to-b from-gray-950 to-gray-900 text-gray-100' : 'bg-gradient-to-b from-gray-50 to-white text-gray-900'}`}>
      {/* Header */}
      <header className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border-b shadow-sm sticky top-0 z-50`}>
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-gradient-to-br from-blue-600 to-teal-400 rounded-md flex items-center justify-center text-white font-bold">
              GF
            </div>
            <div className="text-lg font-semibold">GymAdmin</div>
          </div>

          <nav className="hidden md:flex items-center gap-6">
            <Link to="#features" className="text-sm hover:text-blue-600 transition">Features</Link>
            <Link to="#services" className="text-sm hover:text-blue-600 transition">Services</Link>
            <Link to="#pricing" className="text-sm hover:text-blue-600 transition">Pricing</Link>
            <Link to="#testimonials" className="text-sm hover:text-blue-600 transition">Testimonials</Link>
            <Link to="/login" className="text-sm hover:text-blue-600 transition">Login</Link>
            <Link
              to="/register"
              className="ml-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
            >
              Get Started
            </Link>
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg transition ${isDark ? 'bg-gray-800 hover:bg-gray-700' : 'bg-gray-100 hover:bg-gray-200'}`}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </nav>

          <div className="md:hidden flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg transition ${isDark ? 'bg-gray-800 hover:bg-gray-700' : 'bg-gray-100 hover:bg-gray-200'}`}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <Link
              to="/register"
              className="inline-flex items-center px-3 py-2 bg-blue-600 text-white rounded-md"
            >
              Start
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div>
          <h1 className="text-5xl md:text-6xl font-extrabold leading-tight mb-6">
            Manage your <span className="text-blue-600">gym effortlessly</span> — from anywhere
          </h1>
          <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'} mb-8`}>
            GymAdmin helps fitness centers, trainers, and studios manage members, classes,
            and payments — all from one intuitive dashboard.
          </p>

          <div className="flex flex-wrap gap-4">
            <Link
              to="/register"
              className="px-6 py-3 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 transition"
            >
              Start Free Trial
            </Link>
            <Link
              to="/demo"
              className={`px-6 py-3 border border-blue-600 text-blue-600 rounded-md font-medium transition ${isDark ? 'hover:bg-blue-950' : 'hover:bg-blue-50'}`}
            >
              Book a Demo
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 max-w-sm">
            <div className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border p-5 rounded-lg shadow-sm text-center`}>
              <div className={`text-sm font-semibold ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Active Members</div>
              <div className="text-3xl font-bold text-blue-600">1,245+</div>
            </div>
            <div className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border p-5 rounded-lg shadow-sm text-center`}>
              <div className={`text-sm font-semibold ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Weekly Classes</div>
              <div className="text-3xl font-bold text-blue-600">86</div>
            </div>
          </div>
        </div>

       
      <video
  src={dashboardDemo}
  autoPlay
  loop
  muted
  playsInline
  className="h-104 w-full object-cover rounded-md shadow-sm"
/>
      </section>

      {/* Feature Highlights */}
      <section id="features" className={`py-20 ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}>
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">
            Powerful tools to simplify your daily operations
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: "Member Management",
                icon: <Users className="text-blue-600 w-6 h-6" />,
                desc: "Track attendance, memberships, and progress for every client in one profile.",
              },
              {
                title: "Class Scheduling",
                icon: <Calendar className="text-blue-600 w-6 h-6" />,
                desc: "Create and manage recurring sessions with smart booking automation.",
              },
              {
                title: "Trainer Management",
                icon: <Dumbbell className="text-blue-600 w-6 h-6" />,
                desc: "Assign trainers, set availability, and handle class rosters easily.",
              },
              {
                title: "Payments & Billing",
                icon: <CreditCard className="text-blue-600 w-6 h-6" />,
                desc: "Accept payments, manage subscriptions, and generate invoices instantly.",
              },
              {
                title: "Reports & Analytics",
                icon: <BarChart className="text-blue-600 w-6 h-6" />,
                desc: "Gain insights into member retention, attendance, and revenue growth.",
              },
              {
                title: "Integrations & API",
                icon: <Cpu className="text-blue-600 w-6 h-6" />,
                desc: "Connect seamlessly with calendar apps, payment gateways, and CRMs.",
              },
            ].map((f, i) => (
              <div
                key={i}
                className={`${isDark ? 'bg-gray-900 border-gray-700' : 'bg-white'} border p-6 rounded-lg shadow hover:shadow-md transition`}
              >
                <div className="mb-3">{f.icon}</div>
                <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className={`py-20 ${isDark ? 'bg-gray-900' : 'bg-white'}`}>
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-6">Our Services</h2>
          <p className={`${isDark ? 'text-gray-400' : 'text-gray-600'} max-w-2xl mx-auto mb-12`}>
            We offer a comprehensive set of digital tools designed for gyms, fitness clubs, and personal trainers to operate efficiently and boost member engagement.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className={`p-6 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-50'} border rounded-lg shadow-sm hover:shadow-md transition`}>
              <ShieldCheck className="w-10 h-10 text-blue-600 mx-auto mb-4" />
              <h4 className="font-semibold mb-2">Automated Attendance Tracking</h4>
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Use digital check-ins and RFID support to simplify entry tracking.
              </p>
            </div>

            <div className={`p-6 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-50'} border rounded-lg shadow-sm hover:shadow-md transition`}>
              <Calendar className="w-10 h-10 text-blue-600 mx-auto mb-4" />
              <h4 className="font-semibold mb-2">Personalized Workout Plans</h4>
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Trainers can assign and track client-specific workout and diet plans.
              </p>
            </div>

            <div className={`p-6 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-50'} border rounded-lg shadow-sm hover:shadow-md transition`}>
              <BarChart className="w-10 h-10 text-blue-600 mx-auto mb-4" />
              <h4 className="font-semibold mb-2">Real-Time Performance Analytics</h4>
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Visualize progress, track KPIs, and measure gym growth metrics.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section id="pricing" className="py-20 bg-gradient-to-r from-blue-600 to-teal-400 text-white text-center">
        <div className="container mx-auto px-6">
          <h3 className="text-3xl font-bold mb-4">Start your journey with GymAdmin</h3>
          <p className="mb-6 text-blue-50 max-w-2xl mx-auto">
            Try all features free for 14 days — no credit card required. Experience how effortless gym management can be.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="px-6 py-3 bg-white text-blue-600 font-semibold rounded-md hover:bg-blue-100 transition"
            >
              Start Free Trial
            </Link>
            <Link
              to="/demo"
              className="px-6 py-3 border border-white text-white font-semibold rounded-md hover:bg-white/10 transition"
            >
              Book a Demo
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={`${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} border-t mt-12`}>
        <div className="container mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 bg-gradient-to-br from-blue-600 to-teal-400 rounded-md flex items-center justify-center text-white font-bold">
              GF
            </div>
            <div className="font-semibold">GymAdmin</div>
          </div>
          <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            © {new Date().getFullYear()} GymAdmin — Empowering Fitness Businesses
          </div>
          <div className="flex items-center gap-4">
            <Link to="#docs" className={`text-sm ${isDark ? 'text-gray-400 hover:text-blue-400' : 'text-gray-600 hover:text-blue-600'} transition`}>
              Docs
            </Link>
            <Link to="#" className={`text-sm ${isDark ? 'text-gray-400 hover:text-blue-400' : 'text-gray-600 hover:text-blue-600'} transition`}>
              Privacy
            </Link>
            <Link to="#" className={`text-sm ${isDark ? 'text-gray-400 hover:text-blue-400' : 'text-gray-600 hover:text-blue-600'} transition`}>
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
