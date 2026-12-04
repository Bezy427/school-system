import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Clock,
  GraduationCap,
  Search,
  RefreshCw,
  UserRound,
  ClipboardList,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { getMyAssignments } from "../../services/assignmentService";
import "./Assignments.css";

function formatDeadline(value) {
  if (!value) return "No deadline specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Invalid deadline";
  }

  return date.toLocaleString([], {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function isPastDeadline(value) {
  if (!value) return false;

  const date = new Date(value);

  return !Number.isNaN(date.getTime()) && date.getTime() < Date.now();
}

function getDeadlineDate(value) {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

export default function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAssignments() {
    try {
      setLoading(true);
      setError("");

      const data = await getMyAssignments();

      setAssignments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Something went wrong while loading assignments.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAssignments();
  }, []);

  const filteredAssignments = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return assignments;

    return assignments.filter((assignment) => {
      const subject = assignment.subjectName || "";
      const teacher = assignment.teacherName || "";
      const instructions = assignment.actions || "";

      return (
        subject.toLowerCase().includes(search) ||
        teacher.toLowerCase().includes(search) ||
        instructions.toLowerCase().includes(search)
      );
    });
  }, [assignments, searchTerm]);

  const overdueCount = assignments.filter((assignment) =>
    isPastDeadline(assignment.dueDate)
  ).length;

  const upcomingCount = assignments.length - overdueCount;

  const nextDeadline = useMemo(() => {
    const upcoming = assignments
      .map((assignment) => ({
        ...assignment,
        parsedDeadline: getDeadlineDate(assignment.dueDate),
      }))
      .filter(
        (assignment) =>
          assignment.parsedDeadline &&
          assignment.parsedDeadline.getTime() >= Date.now()
      )
      .sort(
        (a, b) =>
          a.parsedDeadline.getTime() - b.parsedDeadline.getTime()
      );

    return upcoming[0] || null;
  }, [assignments]);

  return (
    <div className="assignments-page">
      <header className="assignments-topbar">
        <Link to="/students" className="assignments-brand">
          <div className="assignments-brand-icon">
            <GraduationCap size={25} />
          </div>

          <div>
            <h2>Dombotombo</h2>
            <span>Government Primary School</span>
          </div>
        </Link>

        <Link to="/students" className="assignments-back-link">
          <ArrowLeft size={17} />
          <span>Back to Dashboard</span>
        </Link>
      </header>

      <main className="assignments-main">
        <section className="assignments-heading">
          <div>
            <p className="assignments-eyebrow">STUDENT PORTAL</p>
            <h1>My Assignments</h1>
            <p className="assignments-subtitle">
              View your assigned work, read instructions and keep track of
              important deadlines.
            </p>
          </div>

          <button
            type="button"
            className="assignments-refresh"
            onClick={loadAssignments}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? "spinning" : ""} />
            Refresh
          </button>
        </section>

        <section className="assignments-stats">
          <div className="assignment-stat-card">
            <div className="assignment-stat-icon purple">
              <ClipboardList size={21} />
            </div>
            <div>
              <span>Total assignments</span>
              <strong>{loading ? "—" : assignments.length}</strong>
            </div>
          </div>

          <div className="assignment-stat-card">
            <div className="assignment-stat-icon green">
              <CheckCircle2 size={21} />
            </div>
            <div>
              <span>Upcoming deadlines</span>
              <strong>{loading ? "—" : upcomingCount}</strong>
            </div>
          </div>

          <div className="assignment-stat-card">
            <div className="assignment-stat-icon orange">
              <Clock size={21} />
            </div>
            <div>
              <span>Past deadlines</span>
              <strong>{loading ? "—" : overdueCount}</strong>
            </div>
          </div>
        </section>

        {nextDeadline && !loading && (
          <section className="next-assignment-deadline">
            <div className="next-deadline-icon">
              <CalendarDays size={22} />
            </div>

            <div>
              <span>Next upcoming deadline</span>
              <strong>
                {nextDeadline.subjectName || "Assignment"}
              </strong>
              <p>{formatDeadline(nextDeadline.dueDate)}</p>
            </div>
          </section>
        )}

        <section className="assignments-content">
          <div className="assignments-list-heading">
            <div>
              <h2>All assignments</h2>
              <p>
                {loading
                  ? "Loading your assignments..."
                  : `${filteredAssignments.length} assignment${
                      filteredAssignments.length === 1 ? "" : "s"
                    } found`}
              </p>
            </div>

            <div className="assignments-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search assignments..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>
          </div>

          {loading && (
            <div className="assignments-message">
              <div className="assignments-loader" />
              <p>Loading your assignments...</p>
            </div>
          )}

          {!loading && error && (
            <div className="assignments-message assignments-error">
              <AlertCircle size={30} />
              <h3>Unable to load assignments</h3>
              <p>{error}</p>
              <button type="button" onClick={loadAssignments}>
                Try again
              </button>
            </div>
          )}

          {!loading && !error && assignments.length === 0 && (
            <div className="assignments-message">
              <div className="assignments-empty-icon">
                <BookOpen size={30} />
              </div>
              <h3>No assignments yet</h3>
              <p>
                Your teachers have not assigned any work to your enrolled
                subjects yet.
              </p>
            </div>
          )}

          {!loading &&
            !error &&
            assignments.length > 0 &&
            filteredAssignments.length === 0 && (
              <div className="assignments-message">
                <Search size={30} />
                <h3>No matching assignments</h3>
                <p>Try searching with a different subject or keyword.</p>
              </div>
            )}

          {!loading && !error && filteredAssignments.length > 0 && (
            <div className="assignments-grid">
              {filteredAssignments.map((assignment) => {
                const overdue = isPastDeadline(assignment.dueDate);

                return (
                  <article
                    className="assignment-card"
                    key={assignment.id}
                  >
                    <div className="assignment-card-top">
                      <div className="assignment-subject-icon">
                        <BookOpen size={21} />
                      </div>

                      <span
                        className={`assignment-deadline-badge ${
                          overdue ? "overdue" : "upcoming"
                        }`}
                      >
                        {overdue ? "Deadline passed" : "Upcoming"}
                      </span>
                    </div>

                    <div className="assignment-card-body">
                      <span className="assignment-card-label">
                        ASSIGNMENT #{assignment.id}
                      </span>

                      <h3>
                        {assignment.subjectName || "Untitled subject"}
                      </h3>

                      <div className="assignment-teacher">
                        <UserRound size={15} />
                        <span>
                          {assignment.teacherName || "Teacher not specified"}
                        </span>
                      </div>

                      <div className="assignment-instructions">
                        <h4>Instructions</h4>
                        <p>
                          {assignment.actions ||
                            "No instructions have been provided."}
                        </p>
                      </div>
                    </div>

                    <div className="assignment-card-footer">
                      <div className="assignment-due-date">
                        <CalendarDays size={17} />
                        <div>
                          <span>Due date</span>
                          <strong>{formatDeadline(assignment.dueDate)}</strong>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <footer className="assignments-footer">
        <span>Dombotombo Government Primary School</span>
        <span>Student Portal</span>
      </footer>
    </div>
  );
}