
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  GraduationCap,
  LayoutDashboard,
  UserRound,
  BookOpen,
  ClipboardList,
  Award,
  BarChart3,
} from "lucide-react";

import {
  getTeacherSubmissions,
  gradeAssignmentSubmission,
  getMyTeacherSubjects,
  getAllSubjects,
  getTeacherAssignments,
  createTeacherAssignment,
  updateTeacherAssignment,
  deleteTeacherAssignment,
  getTeacherExams,
  getStudentsForExam,
  createStudentResult,
  updateStudentResult,
  markStudentAttendance,
  updateStudentAttendance,
  getSubjectAttendance,
  getSubjectAttendanceSummary,
} from "../../services/teacherService";

import "./TeacherDashboard.css";

const navigation = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "subjects", label: "My Subjects", icon: BookOpen },
  { id: "assignments", label: "Assignments", icon: ClipboardList },
  { id: "submissions", label: "Submissions", icon: ClipboardList },
  { id: "results", label: "Student Results", icon: Award },
  { id: "analytics", label: "Performance Analytics", icon: BarChart3 },
  { id: "attendance", label: "Attendance", icon: ClipboardList },
  { id: "profile", label: "My Profile", icon: UserRound },
];

function getTeacherName(user) {
  const fullName = [user?.firstName, user?.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();

  return fullName || user?.username || user?.email || "Teacher";
}

function formatDate(dateValue) {
  if (!dateValue) return "Not available";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return dateValue;

  return date.toLocaleString();
}

function toDateTimeInput(dateValue) {
  if (!dateValue) return "";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "";

  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );

  return localDate.toISOString().slice(0, 16);
}

function TeacherDashboard() {
  const navigate = useNavigate();

  const [activePage, setActivePage] = useState("overview");

  // Submissions
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Teacher subjects
  const [subjects, setSubjects] = useState([]);
  const [subjectsLoading, setSubjectsLoading] = useState(true);
  const [subjectsError, setSubjectsError] = useState("");

  // Assignments
  const [assignments, setAssignments] = useState([]);
  const [assignmentsLoading, setAssignmentsLoading] = useState(true);
  const [assignmentsError, setAssignmentsError] = useState("");

  // All school subjects for assignment form
  const [allSubjects, setAllSubjects] = useState([]);
  const [allSubjectsLoading, setAllSubjectsLoading] = useState(false);

  // Assignment form
  const [showAssignmentForm, setShowAssignmentForm] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [assignmentSubjectId, setAssignmentSubjectId] = useState("");
  const [assignmentDueDate, setAssignmentDueDate] = useState("");
  const [assignmentActions, setAssignmentActions] = useState("");
  const [assignmentSaving, setAssignmentSaving] = useState(false);
  const [assignmentFormError, setAssignmentFormError] = useState("");
  const [assignmentSuccess, setAssignmentSuccess] = useState("");
  const [deletingAssignmentId, setDeletingAssignmentId] = useState(null);

  // Grading
  const [gradingId, setGradingId] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [marks, setMarks] = useState("");
  const [feedback, setFeedback] = useState("");
  const [gradeError, setGradeError] = useState("");
  const [gradeSuccess, setGradeSuccess] = useState("");

  // Student examination results
const [teacherExams, setTeacherExams] = useState([]);
const [examsLoading, setExamsLoading] = useState(false);
const [examsError, setExamsError] = useState("");

const [selectedExamId, setSelectedExamId] = useState("");
const [examResults, setExamResults] = useState([]);
const [examResultsLoading, setExamResultsLoading] = useState(false);
const [examResultsError, setExamResultsError] = useState("");

const [resultSavingId, setResultSavingId] = useState(null);
const [resultSuccess, setResultSuccess] = useState("");

// Teacher performance analytics (50% is the school's pass mark)
const [analyticsResults, setAnalyticsResults] = useState([]);
const [analyticsLoading, setAnalyticsLoading] = useState(false);
const [analyticsError, setAnalyticsError] = useState("");

// Attendance register
const [attendanceSubjectId, setAttendanceSubjectId] = useState("");
const [attendanceAcademicYear, setAttendanceAcademicYear] = useState(
  String(new Date().getFullYear())
);
const [attendanceDate, setAttendanceDate] = useState(
  new Date().toLocaleDateString("en-CA")
);
const [attendanceStudentId, setAttendanceStudentId] = useState("");
const [attendanceStatus, setAttendanceStatus] = useState("PRESENT");
const [attendanceRecords, setAttendanceRecords] = useState([]);
const [attendanceSummary, setAttendanceSummary] = useState([]);
const [attendanceLoading, setAttendanceLoading] = useState(false);
const [attendanceSaving, setAttendanceSaving] = useState(false);
const [attendanceError, setAttendanceError] = useState("");
const [attendanceSuccess, setAttendanceSuccess] = useState("");
const [attendanceUpdatingId, setAttendanceUpdatingId] = useState(null);

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  }, []);

  const teacherName = getTeacherName(user);

  // =====================================================
  // LOAD DATA
  // =====================================================

  const loadSubmissions = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getTeacherSubmissions();
      setSubmissions(data);
    } catch (err) {
      setError(err.message || "Unable to load submissions.");
    } finally {
      setLoading(false);
    }
  };

  const loadSubjects = async () => {
    setSubjectsLoading(true);
    setSubjectsError("");

    try {
      const data = await getMyTeacherSubjects();
      setSubjects(data);
    } catch (err) {
      setSubjectsError(
        err.message || "Unable to load your subjects."
      );
    } finally {
      setSubjectsLoading(false);
    }
  };

  const loadAssignments = async () => {
    setAssignmentsLoading(true);
    setAssignmentsError("");

    try {
      const data = await getTeacherAssignments();
      setAssignments(data);
    } catch (err) {
      setAssignmentsError(
        err.message || "Unable to load your assignments."
      );
    } finally {
      setAssignmentsLoading(false);
    }
  };

  const loadAllSubjects = async () => {
    setAllSubjectsLoading(true);

    try {
      const data = await getAllSubjects();
      setAllSubjects(data);
    } catch (err) {
      setAssignmentFormError(
        err.message || "Unable to load school subjects."
      );
    } finally {
      setAllSubjectsLoading(false);
    }
  };

  useEffect(() => {
    loadSubmissions();
    loadSubjects();
    loadAssignments();
  }, []);

  // =====================================================
  // DERIVED DATA
  // =====================================================

  const pendingSubmissions = submissions.filter(
    (item) => item.status !== "GRADED"
  );

  const gradedSubmissions = submissions.filter(
    (item) => item.status === "GRADED"
  );

  const analyticsSummary = useMemo(() => {
    const assessed = analyticsResults
      .filter((item) => item.status !== "ABSENT" && item.marks !== null && item.marks !== undefined && String(item.marks).trim() !== "")
      .map((item) => ({ ...item, numericMarks: Number(item.marks) }))
      .filter((item) => Number.isFinite(item.numericMarks));

    const total = assessed.length;
    const totalMarks = assessed.reduce((sum, item) => sum + item.numericMarks, 0);
    const passed = assessed.filter((item) => item.numericMarks >= 50).length;
    const average = total ? totalMarks / total : 0;

    const groupBy = (keyFn) => {
      const groups = new Map();
      assessed.forEach((item) => {
        const key = keyFn(item) || "Unknown";
        const current = groups.get(key) || { total: 0, count: 0 };
        current.total += item.numericMarks;
        current.count += 1;
        groups.set(key, current);
      });
      return [...groups.entries()]
        .map(([name, value]) => ({ name, average: value.total / value.count, count: value.count }))
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    };

    const gradeCounts = analyticsResults.reduce((counts, item) => {
      if (item.status === "ABSENT") return counts;
      const grade = item.grade && String(item.grade).trim()
        ? String(item.grade).trim().toUpperCase()
        : "Ungraded";
      counts[grade] = (counts[grade] || 0) + 1;
      return counts;
    }, {});

    const supportNeeded = assessed
      .filter((item) => item.numericMarks < 50)
      .sort((a, b) => a.numericMarks - b.numericMarks);

    return {
      total,
      totalStudents: analyticsResults.length,
      average,
      passRate: total ? (passed / total) * 100 : 0,
      passed,
      failed: total - passed,
      subjectAverages: groupBy((item) => item.subjectName),
      yearAverages: groupBy((item) => item.academicYear),
      gradeCounts: Object.entries(gradeCounts).sort((a, b) => a[0].localeCompare(b[0])),
      supportNeeded,
    };
  }, [analyticsResults]);

  // =====================================================
  // ASSIGNMENT FORM
  // =====================================================

  const resetAssignmentForm = () => {
    setAssignmentSubjectId("");
    setAssignmentDueDate("");
    setAssignmentActions("");
    setEditingAssignment(null);
    setAssignmentFormError("");
  };

  const openCreateAssignment = async () => {
    resetAssignmentForm();
    setAssignmentSuccess("");
    setShowAssignmentForm(true);

    if (allSubjects.length === 0) {
      await loadAllSubjects();
    }
  };

  const openEditAssignment = async (assignment) => {
    resetAssignmentForm();

    setEditingAssignment(assignment);
    setAssignmentSubjectId(String(assignment.subjectId || ""));
    setAssignmentDueDate(toDateTimeInput(assignment.dueDate));
    setAssignmentActions(assignment.actions || "");

    setAssignmentSuccess("");
    setShowAssignmentForm(true);

    if (allSubjects.length === 0) {
      await loadAllSubjects();
    }
  };

  const closeAssignmentForm = () => {
    if (assignmentSaving) return;

    setShowAssignmentForm(false);
    resetAssignmentForm();
  };

  const handleAssignmentSubmit = async (event) => {
    event.preventDefault();

    setAssignmentFormError("");
    setAssignmentSuccess("");

    if (!assignmentSubjectId) {
      setAssignmentFormError("Please select a subject.");
      return;
    }

    if (!assignmentDueDate) {
      setAssignmentFormError("Please select a due date.");
      return;
    }

    if (!assignmentActions.trim()) {
      setAssignmentFormError("Please enter assignment instructions.");
      return;
    }

    const payload = {
      subjectId: Number(assignmentSubjectId),
      dueDate: assignmentDueDate,
      actions: assignmentActions.trim(),
    };

    setAssignmentSaving(true);

    try {
      if (editingAssignment) {
        await updateTeacherAssignment(
          editingAssignment.id,
          payload
        );

        setAssignmentSuccess(
          "Assignment updated successfully."
        );
      } else {
        await createTeacherAssignment(payload);

        setAssignmentSuccess(
          "Assignment created successfully."
        );
      }

      setShowAssignmentForm(false);
      resetAssignmentForm();

      await loadAssignments();
    } catch (err) {
      setAssignmentFormError(
        err.message || "Unable to save assignment."
      );
    } finally {
      setAssignmentSaving(false);
    }
  };

  const handleDeleteAssignment = async (assignment) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete this ${assignment.subjectName} assignment?`
    );

    if (!confirmed) return;

    setDeletingAssignmentId(assignment.id);
    setAssignmentsError("");
    setAssignmentSuccess("");

    try {
      await deleteTeacherAssignment(assignment.id);

      setAssignments((current) =>
        current.filter((item) => item.id !== assignment.id)
      );

      setAssignmentSuccess("Assignment deleted successfully.");
    } catch (err) {
      setAssignmentsError(
        err.message || "Unable to delete assignment."
      );
    } finally {
      setDeletingAssignmentId(null);
    }
  };

  // =====================================================
  // GRADING
  // =====================================================

  const openGrading = (submission) => {
    setSelectedSubmission(submission);
    setMarks(submission.marks ?? "");
    setFeedback(submission.teacherFeedback ?? "");
    setGradeError("");
    setGradeSuccess("");
  };

  const closeGrading = () => {
    setSelectedSubmission(null);
    setMarks("");
    setFeedback("");
    setGradeError("");
    setGradeSuccess("");
  };

  const handleGradeSubmit = async (event) => {
    event.preventDefault();

    if (!selectedSubmission) return;

    const numericMarks = Number(marks);

    if (
      marks === "" ||
      !Number.isFinite(numericMarks) ||
      numericMarks < 0
    ) {
      setGradeError("Please enter a valid non-negative mark.");
      return;
    }

    setGradingId(selectedSubmission.id);
    setGradeError("");
    setGradeSuccess("");

    try {
      const updatedSubmission = await gradeAssignmentSubmission(
        selectedSubmission.id,
        {
          marks: numericMarks,
          teacherFeedback: feedback.trim(),
        }
      );

      setSubmissions((current) =>
        current.map((item) =>
          item.id === updatedSubmission.id
            ? updatedSubmission
            : item
        )
      );

      setSelectedSubmission(updatedSubmission);
      setGradeSuccess(
        "The submission has been graded successfully."
      );
    } catch (err) {
      setGradeError(
        err.message || "Unable to save the grade."
      );
    } finally {
      setGradingId(null);
    }
  };

  // =====================================================
  // ATTENDANCE REGISTER
  // =====================================================

  const loadAttendance = async (
    subjectId = attendanceSubjectId,
    academicYear = attendanceAcademicYear
  ) => {
    if (!subjectId || !academicYear.trim()) {
      setAttendanceRecords([]);
      setAttendanceSummary([]);
      return;
    }

    setAttendanceLoading(true);
    setAttendanceError("");

    try {
      const [records, summary] = await Promise.all([
        getSubjectAttendance(subjectId, academicYear.trim()),
        getSubjectAttendanceSummary(subjectId, academicYear.trim()),
      ]);

      setAttendanceRecords(records);
      setAttendanceSummary(summary);
    } catch (err) {
      setAttendanceError(
        err.message || "Unable to load attendance records."
      );
    } finally {
      setAttendanceLoading(false);
    }
  };

  const handleAttendanceSubjectChange = async (event) => {
    const subjectId = event.target.value;
    setAttendanceSubjectId(subjectId);
    setAttendanceSuccess("");
    setAttendanceError("");
    await loadAttendance(subjectId, attendanceAcademicYear);
  };

  const handleAttendanceYearChange = async (event) => {
    const academicYear = event.target.value;
    setAttendanceAcademicYear(academicYear);
    setAttendanceSuccess("");
    if (attendanceSubjectId && /^\d{4}$/.test(academicYear)) {
      await loadAttendance(attendanceSubjectId, academicYear);
    } else {
      setAttendanceRecords([]);
      setAttendanceSummary([]);
    }
  };

  const handleMarkAttendance = async (event) => {
    event.preventDefault();
    setAttendanceError("");
    setAttendanceSuccess("");

    if (!attendanceSubjectId) {
      setAttendanceError("Please select a subject.");
      return;
    }

    if (!/^\d{4}$/.test(attendanceAcademicYear.trim())) {
      setAttendanceError("Enter a valid four-digit academic year.");
      return;
    }

    if (!attendanceStudentId || Number(attendanceStudentId) <= 0) {
      setAttendanceError("Enter a valid student ID.");
      return;
    }

    if (!attendanceDate) {
      setAttendanceError("Please select the attendance date.");
      return;
    }

    setAttendanceSaving(true);

    try {
      await markStudentAttendance({
        studentId: Number(attendanceStudentId),
        subjectId: Number(attendanceSubjectId),
        date: attendanceDate,
        status: attendanceStatus,
        academicYear: attendanceAcademicYear.trim(),
      });

      setAttendanceSuccess("Attendance marked successfully.");
      setAttendanceStudentId("");
      await loadAttendance();
    } catch (err) {
      setAttendanceError(
        err.message || "Unable to mark attendance."
      );
    } finally {
      setAttendanceSaving(false);
    }
  };

  const handleUpdateAttendanceStatus = async (record, status) => {
    setAttendanceUpdatingId(record.id);
    setAttendanceError("");
    setAttendanceSuccess("");

    try {
      await updateStudentAttendance(record.id, {
        studentId: record.studentId,
        subjectId: record.subjectId,
        date: record.date,
        status,
        academicYear: record.academicYear || attendanceAcademicYear,
      });

      setAttendanceSuccess(
        `Attendance updated for ${record.studentName || "the student"}.`
      );
      await loadAttendance();
    } catch (err) {
      setAttendanceError(
        err.message || "Unable to update attendance."
      );
    } finally {
      setAttendanceUpdatingId(null);
    }
  };

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  // =====================================================
// STUDENT EXAM RESULTS
// =====================================================

const loadTeacherExams = async () => {
  setExamsLoading(true);
  setExamsError("");

  try {
    const data = await getTeacherExams();
    setTeacherExams(data);
  } catch (err) {
    setExamsError(err.message || "Unable to load exams.");
  } finally {
    setExamsLoading(false);
  }
};

const loadPerformanceAnalytics = async () => {
  setAnalyticsLoading(true);
  setAnalyticsError("");

  try {
    let exams = teacherExams;

    if (!exams.length) {
      exams = await getTeacherExams();
      setTeacherExams(exams);
    }

    if (!exams.length) {
      setAnalyticsResults([]);
      return;
    }

    const examResultGroups = await Promise.all(
      exams.map(async (exam) => {
        const students = await getStudentsForExam(exam.id);

        return students.map((student) => ({
          ...student,
          examId: exam.id,
          subjectName: student.subjectName || exam.subjectName || "Subject",
          academicYear: student.academicYear || exam.academicYear || "Unknown",
          examDate: student.examDate || exam.examDate || null,
        }));
      })
    );

    setAnalyticsResults(examResultGroups.flat());
  } catch (err) {
    setAnalyticsError(
      err.message || "Unable to load performance analytics."
    );
  } finally {
    setAnalyticsLoading(false);
  }
};

const loadExamResults = async (examId) => {
  if (!examId) {
    setExamResults([]);
    return;
  }

  setExamResultsLoading(true);
  setExamResultsError("");
  setResultSuccess("");

  try {
    const data = await getStudentsForExam(examId);
    setExamResults(data);
  } catch (err) {
    setExamResultsError(
      err.message || "Unable to load students for this exam."
    );
  } finally {
    setExamResultsLoading(false);
  }
};

const handleExamChange = async (event) => {
  const examId = event.target.value;

  setSelectedExamId(examId);
  await loadExamResults(examId);
};

const handleResultFieldChange = (studentId, field, value) => {
  setExamResults((current) =>
    current.map((result) =>
      result.studentId === studentId
        ? { ...result, [field]: value }
        : result
    )
  );
};

const handleSaveStudentResult = async (result) => {
  if (!selectedExamId) {
    setExamResultsError("Please select an exam.");
    return;
  }

  if (
    result.marks === null ||
    result.marks === undefined ||
    String(result.marks).trim() === "" ||
    !result.grade ||
    !String(result.grade).trim()
  ) {
    setExamResultsError("Please enter both marks and grade.");
    return;
  }

  const numericMarks = Number(result.marks);

  if (!Number.isFinite(numericMarks) || numericMarks < 0) {
    setExamResultsError("Please enter valid non-negative marks.");
    return;
  }

  const payload = {
    examId: Number(selectedExamId),
    studentId: result.studentId,
    marks: String(result.marks).trim(),
    grade: String(result.grade).trim(),
    status: result.status || "PRESENT",
  };

  setResultSavingId(result.studentId);
  setExamResultsError("");
  setResultSuccess("");

  try {
    let savedResult;

    if (result.id) {
      savedResult = await updateStudentResult(
        result.id,
        {
          marks: payload.marks,
          grade: payload.grade,
          status: payload.status,
        }
      );
    } else {
      savedResult = await createStudentResult(payload);
    }

    setExamResults((current) =>
      current.map((item) =>
        item.studentId === savedResult.studentId
          ? savedResult
          : item
      )
    );

    setResultSuccess(
      `${savedResult.studentName}'s result ${
        result.id ? "updated" : "saved"
      } successfully.`
    );
  } catch (err) {
    setExamResultsError(
      err.message || "Unable to save student result."
    );
  } finally {
    setResultSavingId(null);
  }
};

  // =====================================================
  // SUBMISSION CARD
  // =====================================================

  const renderSubmissionCard = (submission) => (
    <article className="submission-card" key={submission.id}>
      <div className="submission-card-top">
        <div>
          <h4>{submission.studentName || "Student"}</h4>
          <p>
            {submission.subjectName || "Subject"} · Assignment #
            {submission.assignmentId}
          </p>
        </div>

        <span
          className={`submission-status ${
            submission.status === "GRADED" ? "graded" : "pending"
          }`}
        >
          {submission.status || "SUBMITTED"}
        </span>
      </div>

      <div className="submission-description">
        <strong>Assignment</strong>
        <p>
          {submission.assignmentActions ||
            "No assignment description."}
        </p>
      </div>

      <div className="submission-description">
        <strong>Student's submission</strong>
        <p>
          {submission.submissionText ||
            "No written submission provided."}
        </p>
      </div>

      {submission.fileUrl && (
        <a
          className="submission-file-link"
          href={submission.fileUrl}
          target="_blank"
          rel="noreferrer"
        >
          View submitted file
        </a>
      )}

      <div className="submission-meta">
        <span>
          Submitted: {formatDate(submission.submittedAt)}
        </span>

        {submission.status === "GRADED" && (
          <strong>Marks: {submission.marks}</strong>
        )}
      </div>

      {submission.status === "GRADED" &&
        submission.teacherFeedback && (
          <div className="submission-feedback">
            <strong>Teacher feedback</strong>
            <p>{submission.teacherFeedback}</p>
          </div>
        )}

      <button
        type="button"
        className="grade-button"
        onClick={() => openGrading(submission)}
        disabled={submission.status === "GRADED"}
      >
        {submission.status === "GRADED"
          ? "Already graded"
          : "Grade submission"}
      </button>
    </article>
  );

  // =====================================================
  // ASSIGNMENT CARD
  // =====================================================

  const renderAssignmentCard = (assignment) => (
    <article className="overview-assignment" key={assignment.id}>
      <div className="submission-card-top">
        <div>
          <strong>{assignment.subjectName || "Subject"}</strong>
          <p>Assignment #{assignment.id}</p>
        </div>

        <span className="submission-status pending">
          {assignment.dueDate &&
          new Date(assignment.dueDate) < new Date()
            ? "PAST DUE"
            : "ACTIVE"}
        </span>
      </div>

      <p>{assignment.actions}</p>

      <small>
        Due: {formatDate(assignment.dueDate)}
      </small>

      <div className="assignment-card-actions">
        <button
          type="button"
          className="teacher-text-button"
          onClick={() => openEditAssignment(assignment)}
        >
          Edit
        </button>

        <button
          type="button"
          className="teacher-text-button"
          onClick={() => handleDeleteAssignment(assignment)}
          disabled={deletingAssignmentId === assignment.id}
        >
          {deletingAssignmentId === assignment.id
            ? "Deleting..."
            : "Delete"}
        </button>
      </div>
    </article>
  );

  // =====================================================
  // ASSIGNMENTS PAGE
  // =====================================================

  const renderAssignments = () => (
    <section className="teacher-section">
      <div className="teacher-section-heading">
        <div>
          <h2>My Assignments</h2>
          <p>
            Create, manage and review assignments for your students.
          </p>
        </div>

        <div className="assignment-heading-actions">
          <button
            type="button"
            className="teacher-refresh-button"
            onClick={loadAssignments}
            disabled={assignmentsLoading}
          >
            {assignmentsLoading ? "Refreshing..." : "Refresh"}
          </button>

          <button
            type="button"
            className="grade-button"
            onClick={openCreateAssignment}
          >
            + Create Assignment
          </button>
        </div>
      </div>

      {assignmentSuccess && (
        <div className="teacher-success">
          {assignmentSuccess}
        </div>
      )}

      {assignmentsError && (
        <div className="teacher-error">
          {assignmentsError}
        </div>
      )}

      {assignmentsLoading ? (
        <div className="teacher-loading">
          Loading your assignments...
        </div>
      ) : assignments.length === 0 ? (
        <div className="teacher-empty-state">
          <div className="empty-icon">✎</div>
          <h4>No assignments created yet</h4>
          <p>
            Create your first assignment to give students work to complete.
          </p>

          <button
            type="button"
            className="grade-button"
            onClick={openCreateAssignment}
          >
            Create your first assignment
          </button>
        </div>
      ) : (
        <>
          <div className="submission-summary">
            <span>
              Total assignments: <strong>{assignments.length}</strong>
            </span>
          </div>

          <div className="overview-assignment-list">
            {assignments.map(renderAssignmentCard)}
          </div>
        </>
      )}
    </section>
  );

  // =====================================================
  // SUBMISSIONS PAGE
  // =====================================================

  const renderSubmissions = () => (
    <section className="teacher-section">
      <div className="teacher-section-heading">
        <div>
          <h2>Student Submissions</h2>
          <p>
            Review, mark and provide feedback on student work.
          </p>
        </div>

        <button
          type="button"
          className="teacher-refresh-button"
          onClick={loadSubmissions}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && <div className="teacher-error">{error}</div>}

      {loading ? (
        <div className="teacher-loading">
          Loading student submissions...
        </div>
      ) : submissions.length === 0 ? (
        <div className="teacher-empty-state">
          <div className="empty-icon">▣</div>
          <h4>No submissions found</h4>
          <p>
            Student submissions for your assignments will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="submission-summary">
            <span>
              Awaiting review:{" "}
              <strong>{pendingSubmissions.length}</strong>
            </span>

            <span>
              Graded: <strong>{gradedSubmissions.length}</strong>
            </span>
          </div>

          <div className="submission-list">
            {submissions.map(renderSubmissionCard)}
          </div>
        </>
      )}
    </section>
  );

  // =====================================================
  // OVERVIEW
  // =====================================================

  const renderOverview = () => (
    <>
      <section className="teacher-welcome">
        <div>
          <p className="teacher-eyebrow">TEACHER PORTAL</p>
          <h2>Welcome back, {teacherName}!</h2>
          <p>
            Here's an overview of your teaching activities.
          </p>
        </div>

        <div className="teacher-welcome-icon">✦</div>
      </section>

      <section className="teacher-stats">
        <article className="teacher-stat-card">
          <div className="stat-icon maroon">▤</div>
          <div>
            <p>My Subjects</p>
            <h3>{subjectsLoading ? "..." : subjects.length}</h3>
            <span>Subjects assigned to you</span>
          </div>
        </article>

        <article className="teacher-stat-card">
          <div className="stat-icon gold">✎</div>
          <div>
            <p>Assignments</p>
            <h3>{assignments.length}</h3>
            <span>Assignments created</span>
          </div>
        </article>

        <article className="teacher-stat-card">
          <div className="stat-icon blue">▣</div>
          <div>
            <p>Pending Review</p>
            <h3>{pendingSubmissions.length}</h3>
            <span>Awaiting your attention</span>
          </div>
        </article>

        <article className="teacher-stat-card">
          <div className="stat-icon green">✓</div>
          <div>
            <p>Graded Work</p>
            <h3>{gradedSubmissions.length}</h3>
            <span>Completed grading</span>
          </div>
        </article>
      </section>

      {error && <div className="teacher-error">{error}</div>}
      {assignmentsError && (
        <div className="teacher-error">{assignmentsError}</div>
      )}
      {subjectsError && (
        <div className="teacher-error">{subjectsError}</div>
      )}

      <section className="teacher-content-grid">
        <article className="teacher-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Assignments</h3>
              <p>Your recently created assignments.</p>
            </div>

            <button
              className="teacher-text-button"
              onClick={() => setActivePage("assignments")}
            >
              View all
            </button>
          </div>

          {assignmentsLoading ? (
            <div className="teacher-loading">Loading...</div>
          ) : assignments.length === 0 ? (
            <div className="teacher-empty-state">
              <h4>No assignments found</h4>
              <p>Create an assignment to get started.</p>
            </div>
          ) : (
            <div className="overview-assignment-list">
              {assignments.slice(0, 4).map((assignment) => (
                <div
                  className="overview-assignment"
                  key={assignment.id}
                >
                  <strong>{assignment.subjectName}</strong>
                  <p>{assignment.actions}</p>
                  <small>
                    Due: {formatDate(assignment.dueDate)}
                  </small>
                </div>
              ))}
            </div>
          )}
        </article>

        <article className="teacher-panel">
          <div className="panel-heading">
            <div>
              <h3>Submission Overview</h3>
              <p>Work requiring your attention.</p>
            </div>

            <button
              className="teacher-text-button"
              onClick={() => setActivePage("submissions")}
            >
              View all
            </button>
          </div>

          <div className="teacher-submission-count">
            <strong>{pendingSubmissions.length}</strong>
            <span>Submissions awaiting review</span>
          </div>

          <div className="teacher-submission-count">
            <strong>{gradedSubmissions.length}</strong>
            <span>Submissions already graded</span>
          </div>
        </article>
      </section>

      <section className="teacher-quick-actions">
        <h3>Quick Actions</h3>

        <div className="quick-action-grid">
          <button
            onClick={openCreateAssignment}
            className="quick-action"
          >
            <span>＋</span>
            <div>
              <strong>Create Assignment</strong>
              <small>Give your students new work</small>
            </div>
          </button>

          <button
            onClick={() => setActivePage("submissions")}
            className="quick-action"
          >
            <span>▣</span>
            <div>
              <strong>Review Submissions</strong>
              <small>Mark and give feedback</small>
            </div>
          </button>
        </div>
      </section>
    </>
  );

  // =====================================================
  // ATTENDANCE PAGE
  // =====================================================

  const renderAttendance = () => {
    const assignedSubjectNames = new Set(
      subjects.map((subject) =>
        typeof subject === "string" ? subject : subject.subjectName
      )
    );
    const attendanceSubjects = allSubjects.filter((subject) =>
      assignedSubjectNames.has(subject.subjectName)
    );

    return (
      <section className="teacher-section">
        <div className="teacher-section-heading">
          <div>
            <h2>Attendance Register</h2>
            <p>Record and review attendance for your assigned subjects.</p>
          </div>

          <button
            type="button"
            className="teacher-refresh-button"
            onClick={() => loadAttendance()}
            disabled={attendanceLoading || !attendanceSubjectId}
          >
            {attendanceLoading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        <div className="results-exam-selector">
          <label htmlFor="attendance-subject">Subject</label>
          <select
            id="attendance-subject"
            value={attendanceSubjectId}
            onChange={handleAttendanceSubjectChange}
            disabled={allSubjectsLoading}
          >
            <option value="">
              {allSubjectsLoading ? "Loading subjects..." : "Choose a subject"}
            </option>
            {attendanceSubjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.subjectName}
              </option>
            ))}
          </select>

          <label htmlFor="attendance-year">Academic year</label>
          <input
            id="attendance-year"
            type="number"
            min="2000"
            max="9999"
            step="1"
            value={attendanceAcademicYear}
            onChange={handleAttendanceYearChange}
          />
        </div>

        {attendanceError && (
          <div className="teacher-error">{attendanceError}</div>
        )}
        {attendanceSuccess && (
          <div className="teacher-success">{attendanceSuccess}</div>
        )}

        <div className="teacher-panel" style={{ marginBottom: "22px" }}>
          <div className="panel-heading">
            <div>
              <h3>Mark Student Attendance</h3>
              <p>
                Enter the student's ID and record their attendance for the
                selected subject and academic year.
              </p>
            </div>
          </div>

          <form onSubmit={handleMarkAttendance} className="attendance-form">
            <label htmlFor="attendance-student-id">Student ID</label>
            <input
              id="attendance-student-id"
              type="number"
              min="1"
              value={attendanceStudentId}
              onChange={(event) => setAttendanceStudentId(event.target.value)}
              placeholder="Enter student ID"
              required
            />

            <label htmlFor="attendance-date">Attendance date</label>
            <input
              id="attendance-date"
              type="date"
              value={attendanceDate}
              onChange={(event) => setAttendanceDate(event.target.value)}
              required
            />

            <label htmlFor="attendance-status">Status</label>
            <select
              id="attendance-status"
              value={attendanceStatus}
              onChange={(event) => setAttendanceStatus(event.target.value)}
            >
              <option value="PRESENT">Present</option>
              <option value="ABSENT">Absent</option>
              <option value="LATE">Late</option>
              <option value="EXCUSED">Excused</option>
            </select>

            <button
              type="submit"
              className="grade-button"
              disabled={attendanceSaving || !attendanceSubjectId}
            >
              {attendanceSaving ? "Saving..." : "Save Attendance"}
            </button>
          </form>
        </div>

        {!attendanceSubjectId ? (
          <div className="teacher-empty-state">
            <h4>Select a subject</h4>
            <p>Choose one of your assigned subjects to view its attendance.</p>
          </div>
        ) : attendanceLoading ? (
          <div className="teacher-loading">Loading attendance...</div>
        ) : (
          <>
            <div className="submission-summary">
              <span>
                Students with records: <strong>{attendanceSummary.length}</strong>
              </span>
              <span>
                Attendance records: <strong>{attendanceRecords.length}</strong>
              </span>
            </div>

            {attendanceSummary.length > 0 && (
              <div className="results-table-wrapper">
                <table className="teacher-results-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Registration No.</th>
                      <th>Present</th>
                      <th>Absent</th>
                      <th>Late</th>
                      <th>Excused</th>
                      <th>Attendance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceSummary.map((item) => (
                      <tr key={`${item.studentId}-${item.subjectId}-${item.academicYear}`}>
                        <td><strong>{item.studentName}</strong></td>
                        <td>{item.registrationNumber || "—"}</td>
                        <td>{item.presentCount}</td>
                        <td>{item.absentCount}</td>
                        <td>{item.lateCount}</td>
                        <td>{item.excusedCount}</td>
                        <td><strong>{Number(item.attendancePercentage || 0).toFixed(2)}%</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="panel-heading" style={{ marginTop: "28px" }}>
              <div>
                <h3>Attendance Records</h3>
                <p>Update a record's status if a correction is required.</p>
              </div>
            </div>

            {attendanceRecords.length === 0 ? (
              <div className="teacher-empty-state">
                <h4>No attendance records yet</h4>
                <p>Records you create will appear here.</p>
              </div>
            ) : (
              <div className="results-table-wrapper">
                <table className="teacher-results-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Student</th>
                      <th>Registration No.</th>
                      <th>Status</th>
                      <th>Update status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceRecords.map((record) => (
                      <tr key={record.id}>
                        <td>{record.date}</td>
                        <td><strong>{record.studentName}</strong></td>
                        <td>{record.registrationNumber || "—"}</td>
                        <td>{record.status}</td>
                        <td>
                          <select
                            value={record.status}
                            onChange={(event) =>
                              handleUpdateAttendanceStatus(record, event.target.value)
                            }
                            disabled={attendanceUpdatingId === record.id}
                            aria-label={`Update attendance for ${record.studentName}`}
                          >
                            <option value="PRESENT">Present</option>
                            <option value="ABSENT">Absent</option>
                            <option value="LATE">Late</option>
                            <option value="EXCUSED">Excused</option>
                          </select>
                          {attendanceUpdatingId === record.id && (
                            <small> Saving...</small>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </section>
    );
  };

  // =====================================================
  // TEACHER PERFORMANCE ANALYTICS
  // =====================================================

  const renderPerformanceAnalytics = () => {
    const metricCardStyle = {
      background: "#fff",
      border: "1px solid #eadfe2",
      borderRadius: "14px",
      padding: "18px",
      minWidth: 0,
    };
    const barTrackStyle = {
      height: "10px",
      background: "#f1e9eb",
      borderRadius: "99px",
      overflow: "hidden",
      marginTop: "8px",
    };

    return (
      <section className="teacher-section">
        <div className="teacher-section-heading">
          <div>
            <h2>Student Performance Analytics</h2>
            <p>Analysis of examination results across your assigned subjects. The pass mark is 50%.</p>
          </div>
          <button
            type="button"
            className="teacher-refresh-button"
            onClick={loadPerformanceAnalytics}
            disabled={analyticsLoading}
          >
            {analyticsLoading ? "Refreshing..." : "Refresh Analytics"}
          </button>
        </div>

        {analyticsError && <div className="teacher-error">{analyticsError}</div>}

        {analyticsLoading ? (
          <div className="teacher-loading">Calculating student performance...</div>
        ) : analyticsResults.length === 0 ? (
          <div className="teacher-empty-state">
            <div className="empty-icon">▥</div>
            <h4>No examination data available</h4>
            <p>Once examination results have been entered for your subjects, performance analytics will appear here.</p>
            <button type="button" className="grade-button" onClick={loadPerformanceAnalytics}>Load Analytics</button>
          </div>
        ) : (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "14px", marginBottom: "22px" }}>
              <div style={metricCardStyle}><small>Class average</small><h2 style={{ color: "#650d27", margin: "8px 0 0" }}>{analyticsSummary.total ? `${analyticsSummary.average.toFixed(1)}%` : "—"}</h2></div>
              <div style={metricCardStyle}><small>Pass rate</small><h2 style={{ color: "#237a50", margin: "8px 0 0" }}>{analyticsSummary.total ? `${analyticsSummary.passRate.toFixed(1)}%` : "—"}</h2></div>
              <div style={metricCardStyle}><small>Results assessed</small><h2 style={{ color: "#650d27", margin: "8px 0 0" }}>{analyticsSummary.total}</h2></div>
              <div style={metricCardStyle}><small>Need support</small><h2 style={{ color: "#a34a24", margin: "8px 0 0" }}>{analyticsSummary.supportNeeded.length}</h2></div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "18px", marginBottom: "22px" }}>
              <div style={metricCardStyle}>
                <h3 style={{ marginTop: 0 }}>Subject averages</h3>
                {analyticsSummary.subjectAverages.length ? analyticsSummary.subjectAverages.map((item) => (
                  <div key={item.name} style={{ marginBottom: "15px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}><strong>{item.name}</strong><span>{item.average.toFixed(1)}%</span></div>
                    <div style={barTrackStyle}><div style={{ width: `${Math.max(0, Math.min(100, item.average))}%`, height: "100%", background: item.average >= 50 ? "#237a50" : "#b45b3c", borderRadius: "99px" }} /></div>
                    <small>{item.count} assessed result{item.count === 1 ? "" : "s"}</small>
                  </div>
                )) : <p>No marked results yet.</p>}
              </div>

              <div style={metricCardStyle}>
                <h3 style={{ marginTop: 0 }}>Grade distribution</h3>
                {analyticsSummary.gradeCounts.length ? analyticsSummary.gradeCounts.map(([grade, count]) => (
                  <div key={grade} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid #f1e9eb" }}><span>{grade}</span><strong>{count}</strong></div>
                )) : <p>No grades recorded yet.</p>}
                <div style={{ display: "flex", justifyContent: "space-between", paddingTop: "12px" }}><span>Passed (50%+)</span><strong>{analyticsSummary.passed}</strong></div>
                <div style={{ display: "flex", justifyContent: "space-between", paddingTop: "8px" }}><span>Below 50%</span><strong>{analyticsSummary.failed}</strong></div>
              </div>

              <div style={metricCardStyle}>
                <h3 style={{ marginTop: 0 }}>Academic-year averages</h3>
                {analyticsSummary.yearAverages.length ? analyticsSummary.yearAverages.map((item) => (
                  <div key={item.name} style={{ marginBottom: "15px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}><strong>{item.name}</strong><span>{item.average.toFixed(1)}%</span></div>
                    <div style={barTrackStyle}><div style={{ width: `${Math.max(0, Math.min(100, item.average))}%`, height: "100%", background: "#790d29", borderRadius: "99px" }} /></div>
                  </div>
                )) : <p>No academic-year data yet.</p>}
              </div>
            </div>

            <div style={metricCardStyle}>
              <h3 style={{ marginTop: 0 }}>Students needing additional support</h3>
              <p style={{ color: "#665b5e" }}>Students with a recorded mark below 50%. Use this list to identify learners who may benefit from extra guidance.</p>
              {analyticsSummary.supportNeeded.length === 0 ? (
                <p>No students are currently below the pass mark.</p>
              ) : (
                <div className="results-table-wrapper">
                  <table className="teacher-results-table">
                    <thead><tr><th>Student</th><th>Registration No.</th><th>Subject</th><th>Year</th><th>Marks</th></tr></thead>
                    <tbody>
                      {analyticsSummary.supportNeeded.slice(0, 20).map((item, index) => (
                        <tr key={`${item.examId}-${item.studentId}-${index}`}>
                          <td><strong>{item.studentName || "Student"}</strong></td>
                          <td>{item.registrationNumber || "—"}</td>
                          <td>{item.subjectName}</td>
                          <td>{item.academicYear}</td>
                          <td>{item.numericMarks.toFixed(1)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {analyticsSummary.supportNeeded.length > 20 && <small>Showing the first 20 of {analyticsSummary.supportNeeded.length} results.</small>}
            </div>
          </>
        )}
      </section>
    );
  };

  // =====================================================
  // RESULTS PAGE
  // =====================================================

const renderResults = () => (
  <section className="teacher-section">
    <div className="teacher-section-heading">
      <div>
        <h2>Student Examination Results</h2>
        <p>
          Select an examination to enter or update student marks and grades.
        </p>
      </div>

      <button
        type="button"
        className="teacher-refresh-button"
        onClick={loadTeacherExams}
        disabled={examsLoading}
      >
        {examsLoading ? "Refreshing..." : "Refresh Exams"}
      </button>
    </div>

    {examsError && (
      <div className="teacher-error">{examsError}</div>
    )}

    <div className="results-exam-selector">
      <label htmlFor="teacher-exam-select">
        Select Examination
      </label>

      <select
        id="teacher-exam-select"
        value={selectedExamId}
        onChange={handleExamChange}
        disabled={examsLoading}
      >
        <option value="">
          {examsLoading ? "Loading exams..." : "Choose an exam"}
        </option>

        {teacherExams.map((exam) => (
          <option key={exam.id} value={exam.id}>
            {exam.subjectName} — {formatDate(exam.examDate)}
          </option>
        ))}
      </select>
    </div>

    {resultSuccess && (
      <div className="teacher-success">{resultSuccess}</div>
    )}

    {examResultsError && (
      <div className="teacher-error">{examResultsError}</div>
    )}

    {examsLoading ? (
      <div className="teacher-loading">Loading examinations...</div>
    ) : teacherExams.length === 0 ? (
      <div className="teacher-empty-state">
        <div className="empty-icon">▥</div>
        <h4>No examinations available</h4>
        <p>
          Examinations for your assigned subjects will appear here.
        </p>
      </div>
    ) : !selectedExamId ? (
      <div className="teacher-empty-state">
        <div className="empty-icon">▥</div>
        <h4>Select an examination</h4>
        <p>
          Choose an examination above to view its enrolled students.
        </p>
      </div>
    ) : examResultsLoading ? (
      <div className="teacher-loading">
        Loading examination results...
      </div>
    ) : examResults.length === 0 ? (
      <div className="teacher-empty-state">
        <h4>No enrolled students found</h4>
        <p>
          There are currently no enrolled students for this examination.
        </p>
      </div>
    ) : (
      <>
        <div className="submission-summary">
          <span>
            Enrolled students: <strong>{examResults.length}</strong>
          </span>

          <span>
            Results entered:{" "}
            <strong>
              {examResults.filter((result) => result.id).length}
            </strong>
          </span>
        </div>

        <div className="results-table-wrapper">
          <table className="teacher-results-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Registration No.</th>
                <th>Marks</th>
                <th>Grade</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {examResults.map((result) => (
                <tr key={result.studentId}>
                  <td>
                    <strong>{result.studentName}</strong>
                  </td>

                  <td>{result.registrationNumber}</td>

                  <td>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={result.marks ?? ""}
                      onChange={(event) =>
                        handleResultFieldChange(
                          result.studentId,
                          "marks",
                          event.target.value
                        )
                      }
                      placeholder="Marks"
                      aria-label={`Marks for ${result.studentName}`}
                    />
                  </td>

                  <td>
                    <input
                      type="text"
                      value={result.grade ?? ""}
                      onChange={(event) =>
                        handleResultFieldChange(
                          result.studentId,
                          "grade",
                          event.target.value
                        )
                      }
                      placeholder="Grade"
                      aria-label={`Grade for ${result.studentName}`}
                    />
                  </td>

                  <td>
                    <select
                      value={result.status || "PRESENT"}
                      onChange={(event) =>
                        handleResultFieldChange(
                          result.studentId,
                          "status",
                          event.target.value
                        )
                      }
                      aria-label={`Status for ${result.studentName}`}
                    >
                      <option value="PRESENT">Present</option>
                      <option value="ABSENT">Absent</option>
                    </select>
                  </td>

                  <td>
                    <button
                      type="button"
                      className="grade-button results-save-button"
                      onClick={() => handleSaveStudentResult(result)}
                      disabled={resultSavingId === result.studentId}
                    >
                      {resultSavingId === result.studentId
                        ? "Saving..."
                        : result.id
                        ? "Update"
                        : "Save"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    )}
  </section>
);

  // =====================================================
  // PAGE CONTENT
  // =====================================================

  const renderContent = () => {
    switch (activePage) {
      case "subjects":
        return (
          <section className="teacher-section">
            <div className="teacher-section-heading">
              <div>
                <h2>My Subjects</h2>
                <p>Subjects assigned to you by the school.</p>
              </div>

              <button
                type="button"
                className="teacher-refresh-button"
                onClick={loadSubjects}
                disabled={subjectsLoading}
              >
                {subjectsLoading ? "Refreshing..." : "Refresh"}
              </button>
            </div>

            {subjectsError && (
              <div className="teacher-error">{subjectsError}</div>
            )}

            {subjectsLoading ? (
              <div className="teacher-loading">
                Loading your subjects...
              </div>
            ) : subjects.length === 0 ? (
              <div className="teacher-empty-state">
                <div className="empty-icon">▤</div>
                <h4>No subjects assigned yet</h4>
                <p>
                  Your assigned subjects will appear here once assignments
                  have been created for them.
                </p>
              </div>
            ) : (
              <>
                <div className="submission-summary">
                  <span>
                    Assigned subjects: <strong>{subjects.length}</strong>
                  </span>
                </div>

                <div className="overview-assignment-list">
                  {subjects.map((subject) => (
                    <article
                      className="overview-assignment"
                      key={subject}
                    >
                      <strong>{subject}</strong>
                      <p>Assigned teaching subject</p>
                    </article>
                  ))}
                </div>
              </>
            )}
          </section>
        );

      case "assignments":
        return renderAssignments();

      case "submissions":
        return renderSubmissions();

      case "analytics":
        return renderPerformanceAnalytics();

      case "attendance":
        return renderAttendance();

      case "results":
        return (
          <section className="teacher-section">
            <h2>Student Results</h2>
            <p>Graded submissions and marks.</p>

            {gradedSubmissions.length ? (
              <div className="submission-list">
                {gradedSubmissions.map(renderSubmissionCard)}
              </div>
            ) : (
              <div className="teacher-empty-state">
                <h4>No graded results yet</h4>
                <p>
                  Results will appear here after you grade submissions.
                </p>
              </div>
            )}
          </section>
        );

      case "profile":
        return (
          <section className="teacher-placeholder">
            <h2>My Profile</h2>
            <p>
              <strong>Name:</strong> {teacherName}
            </p>
            <p>
              <strong>Email:</strong> {user.email || "Not available"}
            </p>
            <p>
              <strong>Role:</strong> {user.role || "TEACHER"}
            </p>
          </section>
        );

      default:
        return renderOverview();
    }
  };

  const activeLabel =
    navigation.find((item) => item.id === activePage)?.label ||
    "Overview";

  // =====================================================
  // MAIN RENDER
  // =====================================================

  return (
    <div className="teacher-dashboard">
      <aside className="teacher-sidebar">
        <div className="teacher-brand">
          <div className="school-logo"><GraduationCap size={27} /></div>

          <div>
            <h2>DOMBOTOMBO</h2>
            <p>GOVERNMENT PRIMARY SCHOOL</p>
          </div>
        </div>

        <div className="sidebar-section-label">MAIN MENU</div>

        <nav className="teacher-navigation">
          {navigation.map((item) => (
            <button
              key={item.id}
              className={`teacher-nav-item ${
                activePage === item.id ? "active" : ""
              }`}
              onClick={() => {
                setActivePage(item.id);
                if (item.id === "attendance" && allSubjects.length === 0) {
                  loadAllSubjects();
                }
                if (item.id === "analytics") {
                  loadPerformanceAnalytics();
                }
              }}
            >
              <span className="nav-icon">
                <item.icon size={19} />
              </span>
              <span>{item.label}</span>

              {item.id === "submissions" &&
                pendingSubmissions.length > 0 && (
                  <span className="teacher-nav-count">
                    {pendingSubmissions.length}
                  </span>
                )}
            </button>
          ))}
        </nav>

        <div className="teacher-sidebar-footer">
          <div className="teacher-avatar">
            {teacherName.charAt(0).toUpperCase()}
          </div>

          <div className="teacher-user-info">
            <strong>{teacherName}</strong>
            <small>Teacher Account</small>
          </div>
        </div>
      </aside>

      <main className="teacher-main">
        <header className="teacher-topbar">
          <div>
            <p>Dombotombo Government Primary School</p>
            <h1>{activeLabel}</h1>
          </div>

          <div className="teacher-topbar-right">
            <span className="teacher-role">TEACHER</span>

            <div className="teacher-avatar top-avatar">
              {teacherName.charAt(0).toUpperCase()}
            </div>

            <button
              type="button"
              className="teacher-logout-button"
              onClick={handleLogout}
            >
              Sign out
            </button>
          </div>
        </header>

        <div className="teacher-page-content">
          {renderContent()}
        </div>

        <footer className="teacher-footer">
          © {new Date().getFullYear()} Dombotombo Government Primary School
        </footer>
      </main>

      {/* ASSIGNMENT CREATE / EDIT MODAL */}

      {showAssignmentForm && (
        <div className="grading-modal-backdrop">
          <section
            className="grading-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="assignment-modal-title"
          >
            <div className="grading-modal-header">
              <div>
                <p>ASSIGNMENT MANAGEMENT</p>
                <h2 id="assignment-modal-title">
                  {editingAssignment
                    ? "Edit Assignment"
                    : "Create Assignment"}
                </h2>
              </div>

              <button
                type="button"
                className="grading-close-button"
                onClick={closeAssignmentForm}
                disabled={assignmentSaving}
                aria-label="Close assignment form"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleAssignmentSubmit}>
              <label htmlFor="assignment-subject">
                Subject
              </label>

              <select
                id="assignment-subject"
                value={assignmentSubjectId}
                onChange={(event) =>
                  setAssignmentSubjectId(event.target.value)
                }
                required
                disabled={allSubjectsLoading}
              >
                <option value="">
                  {allSubjectsLoading
                    ? "Loading subjects..."
                    : "Select a subject"}
                </option>

                {allSubjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.subjectName}
                  </option>
                ))}
              </select>

              <label htmlFor="assignment-due-date">
                Due date and time
              </label>

              <input
                id="assignment-due-date"
                type="datetime-local"
                value={assignmentDueDate}
                onChange={(event) =>
                  setAssignmentDueDate(event.target.value)
                }
                required
              />

              <label htmlFor="assignment-actions">
                Assignment instructions
              </label>

              <textarea
                id="assignment-actions"
                rows="5"
                maxLength={255}
                value={assignmentActions}
                onChange={(event) =>
                  setAssignmentActions(event.target.value)
                }
                placeholder="Describe the work students must complete..."
                required
              />

              <small>
                {assignmentActions.length}/255 characters
              </small>

              {assignmentFormError && (
                <div className="teacher-error">
                  {assignmentFormError}
                </div>
              )}

              <div className="grading-modal-actions">
                <button
                  type="button"
                  className="grading-cancel-button"
                  onClick={closeAssignmentForm}
                  disabled={assignmentSaving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="grade-button"
                  disabled={
                    assignmentSaving ||
                    allSubjectsLoading ||
                    allSubjects.length === 0
                  }
                >
                  {assignmentSaving
                    ? "Saving..."
                    : editingAssignment
                    ? "Save Changes"
                    : "Create Assignment"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* GRADING MODAL */}

      {selectedSubmission && (
        <div className="grading-modal-backdrop">
          <section
            className="grading-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="grading-modal-title"
          >
            <div className="grading-modal-header">
              <div>
                <p>ASSESSMENT</p>
                <h2 id="grading-modal-title">Grade Submission</h2>
              </div>

              <button
                type="button"
                className="grading-close-button"
                onClick={closeGrading}
                aria-label="Close grading window"
              >
                ×
              </button>
            </div>

            <div className="grading-student-details">
              <strong>{selectedSubmission.studentName}</strong>

              <span>
                {selectedSubmission.subjectName} · Assignment #
                {selectedSubmission.assignmentId}
              </span>
            </div>

            <div className="grading-submission-text">
              <strong>Student's work</strong>

              <p>
                {selectedSubmission.submissionText ||
                  "No written submission provided."}
              </p>

              {selectedSubmission.fileUrl && (
                <a
                  href={selectedSubmission.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  View submitted file
                </a>
              )}
            </div>

            <form onSubmit={handleGradeSubmit}>
              <label htmlFor="submission-marks">Marks</label>

              <input
                id="submission-marks"
                type="number"
                min="0"
                step="0.01"
                value={marks}
                onChange={(event) => setMarks(event.target.value)}
                placeholder="Enter marks"
                required
              />

              <label htmlFor="submission-feedback">
                Teacher feedback
              </label>

              <textarea
                id="submission-feedback"
                rows="4"
                value={feedback}
                onChange={(event) => setFeedback(event.target.value)}
                placeholder="Write feedback for the student..."
              />

              {gradeError && (
                <div className="teacher-error">{gradeError}</div>
              )}

              {gradeSuccess && (
                <div className="teacher-success">{gradeSuccess}</div>
              )}

              <div className="grading-modal-actions">
                <button
                  type="button"
                  className="grading-cancel-button"
                  onClick={closeGrading}
                  disabled={gradingId !== null}
                >
                  Close
                </button>

                <button
                  type="submit"
                  className="grade-button"
                  disabled={gradingId !== null}
                >
                  {gradingId !== null ? "Saving..." : "Save Grade"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default TeacherDashboard;