import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  School,
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  Wallet,
  Bell,
  Settings,
  Search,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  UserPlus,
  CalendarDays,
  TrendingUp,
  MoreHorizontal,
  LogOut,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";

const navigation = [
  { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
  { name: "Students", path: "/admin/students", icon: GraduationCap },
  { name: "Teachers", path: "/admin/teachers", icon: Users },
  { name: "Classes", path: "/admin/lectures", icon: School },
  { name: "Departments", path: "/admin/departments", icon: BookOpen },
  { name: "Attendance", path: "/admin/attendance", icon: CalendarCheck },
  { name: "Examinations", path: "/admin/examinations", icon: ClipboardList },
  { name: "Fees & Payments", path: "/admin/fees", icon: Wallet },
  { name: "Announcements", path: "/admin/announcements", icon: Bell },
];

const enrollmentData = [
  { month: "Jan", students: 420 },
  { month: "Feb", students: 460 },
  { month: "Mar", students: 490 },
  { month: "Apr", students: 510 },
  { month: "May", students: 550 },
  { month: "Jun", students: 590 },
  { month: "Jul", students: 610 },
  { month: "Aug", students: 640 },
  { month: "Sep", students: 680 },
  { month: "Oct", students: 710 },
  { month: "Nov", students: 735 },
];

const attendanceData = [
  { day: "Mon", present: 680, absent: 35 },
  { day: "Tue", present: 695, absent: 25 },
  { day: "Wed", present: 670, absent: 50 },
  { day: "Thu", present: 700, absent: 20 },
  { day: "Fri", present: 685, absent: 35 },
];

const activities = [
  {
    title: "New student registration",
    description: "A new student account was registered",
    time: "Today, 09:30 AM",
    icon: UserPlus,
  },
  {
    title: "Attendance updated",
    description: "Class 7A attendance was submitted",
    time: "Today, 08:45 AM",
    icon: CalendarCheck,
  },
  {
    title: "Examination records",
    description: "Term examination records were updated",
    time: "Yesterday",
    icon: ClipboardList,
  },
];

const stats = [
  {
    title: "Total Students",
    value: "735",
    change: "+12.5%",
    icon: GraduationCap,
    color: "bg-[#f7e9ed] text-[#650d27]",
  },
  {
    title: "Total Teachers",
    value: "42",
    change: "+4.8%",
    icon: Users,
    color: "bg-[#fbf3df] text-[#a77a1d]",
  },
  {
    title: "Total Classes",
    value: "18",
    change: "+2 new",
    icon: School,
    color: "bg-[#f7e9ed] text-[#650d27]",
  },
  {
    title: "Attendance Rate",
    value: "94.6%",
    change: "+3.2%",
    icon: TrendingUp,
    color: "bg-[#e8f4ed] text-[#368357]",
  },
];

const cardClass =
  "rounded-xl border border-[#eee9eb] bg-white shadow-sm transition-shadow hover:shadow-md";

export default function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f6f6f8] text-[#29232a]">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#650d27] text-white shadow-xl transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex min-h-20 items-center justify-between border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#d5ad55] text-[#650d27] shadow-sm">
              <School size={25} strokeWidth={2.2} />
            </div>

            <div>
              <h1 className="text-sm font-extrabold tracking-[0.12em]">
                DOMBOTOMBO
              </h1>
              <p className="mt-1 text-[10px] font-medium tracking-[0.16em] text-[#e7cbd3]">
                SCHOOL PORTAL
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-white/80 transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#d9aebb]">
            Main Menu
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  end={item.path === "/admin"}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? "bg-[#e5b94b] text-[#650d27] shadow-sm"
                        : "text-gray-200 hover:bg-white/10 hover:text-white"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon size={19} strokeWidth={2} />
                      <span className="flex-1">{item.name}</span>
                      {isActive && <ChevronRight size={17} />}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-white/10 p-4">
          <NavLink
            to="/admin/settings"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                isActive
                  ? "bg-white/10 text-white"
                  : "text-gray-200 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            <Settings size={19} />
            Settings
          </NavLink>

          <NavLink
            to="/login"
            onClick={() => setSidebarOpen(false)}
            className="mt-2 flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-200 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut size={19} />
            Sign Out
          </NavLink>
        </div>
      </aside>

      {/* Main area */}
      <div className="min-h-screen lg:ml-72">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between border-b border-[#ece9eb] bg-white/95 px-5 py-3 backdrop-blur md:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-gray-600 transition hover:bg-gray-100 lg:hidden"
            >
              <Menu size={24} />
            </button>

            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-[#650d27]">
                Admin Dashboard
              </h2>
              <p className="mt-0.5 hidden text-xs text-gray-500 sm:block">
                School administration overview
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-5">
            <div className="hidden items-center rounded-xl border border-gray-100 bg-[#f8f7f8] px-3 py-2.5 md:flex">
              <Search size={17} className="text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                aria-label="Search"
                className="w-36 bg-transparent px-2 text-sm text-gray-700 outline-none placeholder:text-gray-400"
              />
            </div>

            <button
              type="button"
              aria-label="Notifications"
              className="relative rounded-full p-2 text-gray-500 transition hover:bg-[#f7edf0] hover:text-[#650d27]"
            >
              <Bell size={21} />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full border-2 border-white bg-red-500" />
            </button>

            <div className="flex items-center gap-2.5 border-l border-gray-100 pl-3 md:pl-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#790d29] text-sm font-bold text-white shadow-sm">
                A
              </div>

              <div className="hidden sm:block">
                <p className="text-sm font-bold text-gray-800">
                  Administrator
                </p>
                <p className="text-xs text-gray-500">School Admin</p>
              </div>

              <ChevronDown
                size={17}
                className="hidden text-gray-400 sm:block"
              />
            </div>
          </div>
        </header>

        {/* Dashboard content */}
        <main className="mx-auto w-full max-w-[1600px] space-y-7 p-5 md:p-8">
          {/* Welcome */}
          <section className="flex flex-col justify-between gap-5 rounded-xl bg-gradient-to-r from-[#650d27] to-[#831e3c] px-6 py-7 text-white shadow-sm sm:flex-row sm:items-center md:px-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#e7c3ce]">
                Welcome back,
              </p>

              <h1 className="mt-2 text-2xl font-extrabold tracking-tight md:text-3xl">
                School Administrator
              </h1>

              <p className="mt-2 text-sm text-[#f0dce2]">
                Here's what's happening at your school.
              </p>
            </div>

            <button
              type="button"
              className="flex items-center justify-center gap-2 self-start rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-white/15 sm:self-center"
            >
              <CalendarDays size={18} className="text-[#e6c36e]" />
              Academic Year 2026
              <ChevronDown size={16} />
            </button>
          </section>

          {/* Statistics */}
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div key={stat.title} className={`${cardClass} p-5`}>
                  <div className="flex items-center justify-between">
                    <div className={`grid h-12 w-12 place-items-center rounded-xl ${stat.color}`}>
                      <Icon size={22} strokeWidth={2} />
                    </div>

                    <button
                      type="button"
                      aria-label={`More options for ${stat.title}`}
                      className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                    >
                      <MoreHorizontal size={21} />
                    </button>
                  </div>

                  <p className="mt-5 text-xs font-semibold text-gray-500">
                    {stat.title}
                  </p>

                  <div className="mt-2 flex items-end justify-between gap-2">
                    <h3 className="text-3xl font-extrabold tracking-tight text-[#29232a]">
                      {stat.value}
                    </h3>

                    <span className="mb-1 rounded-full bg-[#e8f4ed] px-2 py-1 text-[10px] font-bold text-[#368357]">
                      {stat.change}
                    </span>
                  </div>
                </div>
              );
            })}
          </section>

          {/* Charts */}
          <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            {/* Enrollment chart */}
            <div className={`${cardClass} p-5 md:p-6 xl:col-span-2`}>
              <div className="mb-6 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-gray-800">
                    Student Enrollment
                  </h3>
                  <p className="mt-1 text-xs text-gray-500">
                    Enrollment trend throughout the year
                  </p>
                </div>

                <button
                  type="button"
                  className="rounded-lg border border-[#eee9eb] bg-white px-3 py-2 text-xs font-semibold text-gray-600 transition hover:border-[#cdaab5] hover:text-[#650d27]"
                >
                  This Year
                </button>
              </div>

              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={enrollmentData}
                    margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="enrollmentColor"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#790d29" stopOpacity={0.22} />
                        <stop offset="95%" stopColor="#790d29" stopOpacity={0} />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      stroke="#eee9eb"
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#89828a", fontSize: 11 }}
                      dy={8}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#89828a", fontSize: 11 }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 10,
                        border: "1px solid #eee9eb",
                        boxShadow: "0 8px 24px rgba(40, 20, 28, 0.08)",
                        fontSize: 12,
                      }}
                    />

                    <Area
                      type="monotone"
                      dataKey="students"
                      stroke="#790d29"
                      strokeWidth={3}
                      fill="url(#enrollmentColor)"
                      activeDot={{ r: 5, strokeWidth: 0 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Attendance chart */}
            <div className={`${cardClass} p-5 md:p-6`}>
              <div className="mb-6">
                <h3 className="text-base font-extrabold text-gray-800">
                  Weekly Attendance
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Students present and absent
                </p>
              </div>

              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={attendanceData}
                    margin={{ top: 8, right: 0, left: -25, bottom: 0 }}
                  >
                    <CartesianGrid
                      stroke="#eee9eb"
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="day"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#89828a", fontSize: 11 }}
                      dy={8}
                    />
                    <YAxis hide />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 10,
                        border: "1px solid #eee9eb",
                        boxShadow: "0 8px 24px rgba(40, 20, 28, 0.08)",
                        fontSize: 12,
                      }}
                    />
                    <Bar
                      dataKey="present"
                      fill="#790d29"
                      radius={[5, 5, 0, 0]}
                      maxBarSize={28}
                    />
                    <Bar
                      dataKey="absent"
                      fill="#d5ad55"
                      radius={[5, 5, 0, 0]}
                      maxBarSize={28}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-3 flex justify-center gap-5 text-xs text-gray-500">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#790d29]" />
                  Present
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#d5ad55]" />
                  Absent
                </span>
              </div>
            </div>
          </section>

          {/* Recent activity and announcements */}
          <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <div className={`${cardClass} p-5 md:p-6`}>
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-gray-800">
                    Recent Activity
                  </h3>
                  <p className="mt-1 text-xs text-gray-500">
                    Latest updates across the school
                  </p>
                </div>

                <button
                  type="button"
                  className="text-xs font-bold text-[#790d29] transition hover:text-[#57091d]"
                >
                  View all
                </button>
              </div>

              <div className="space-y-6">
                {activities.map((activity) => {
                  const Icon = activity.icon;

                  return (
                    <div key={activity.title} className="flex gap-4">
                      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#f7e9ed] text-[#790d29]">
                        <Icon size={19} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-gray-800">
                          {activity.title}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {activity.description}
                        </p>

                        <p className="mt-2 text-[11px] text-gray-400">
                          {activity.time}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className={`${cardClass} p-5 md:p-6`}>
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-gray-800">
                    School Announcements
                  </h3>
                  <p className="mt-1 text-xs text-gray-500">
                    Notices and important school information
                  </p>
                </div>

                <button
                  type="button"
                  className="text-xs font-bold text-[#790d29] transition hover:text-[#57091d]"
                >
                  View all
                </button>
              </div>

              <div className="rounded-xl border border-[#f0dfb4] bg-[#fbf6e9] p-4">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#9b741e]">
                  Important Notice
                </p>

                <h4 className="mt-2 text-sm font-bold text-gray-800">
                  Upcoming Academic Activities
                </h4>

                <p className="mt-2 text-xs leading-6 text-gray-600">
                  Important school dates, examination schedules and academic
                  activities will be communicated through this portal.
                </p>
              </div>

              <div className="mt-4 rounded-xl border border-[#eee9eb] bg-[#fcfbfc] p-4">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-gray-400">
                  School Information
                </p>

                <h4 className="mt-2 text-sm font-bold text-gray-800">
                  Welcome to the Admin Portal
                </h4>

                <p className="mt-2 text-xs leading-6 text-gray-500">
                  Use the administration menu to manage the school's academic
                  and operational records.
                </p>
              </div>
            </div>
          </section>

          <footer className="border-t border-[#ece9eb] pt-5 text-center text-[11px] text-gray-400">
            © {new Date().getFullYear()} Dombotombo Government Primary School.
            All rights reserved.
          </footer>
        </main>
      </div>
    </div>
  );
}