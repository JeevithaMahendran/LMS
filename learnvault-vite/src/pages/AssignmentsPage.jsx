import React, { useState } from "react";
import { theme } from "../styles/theme";
import { Card, Button, Badge } from "../components/common";
import { useApp } from "../context/AppContext";
import { ASSIGNMENTS } from "../data/mockData";
import { getGrade } from "../utils/helpers";

const COURSES_LIST = [
  { id: 1, title: "Complete React.js Mastery" },
  { id: 2, title: "Python for Data Science" },
  { id: 4, title: "Node.js & Backend Mastery" },
];

const AssignmentsPage = () => {
  const { user, assignmentSubs, submitAssignment, gradeAssignment, showToast } =
    useApp();

  // ── Local assignment list (starts from mock, instructor can add/delete) ───
  const [assignments, setAssignments] = useState(ASSIGNMENTS);

  // ── Modals ────────────────────────────────────────────────────────────────
  const [uploadModal, setUploadModal] = useState(null); // student submit
  const [fileName, setFileName] = useState("");
  const [feedback, setFeedback] = useState(null); // student view feedback
  const [grading, setGrading] = useState(null); // instructor grade
  const [gradeInput, setGradeInput] = useState({ marks: "", feedback: "" });
  const [showCreate, setShowCreate] = useState(false); // instructor create
  const [deleteConfirm, setDeleteConfirm] = useState(null); // instructor delete confirm

  // ── New assignment form ───────────────────────────────────────────────────
  const [newForm, setNewForm] = useState({
    title: "",
    courseId: 1,
    course: "Complete React.js Mastery",
    due: "",
    maxMarks: 100,
    description: "",
  });

  const isInstructor = user?.role === "instructor";
  const safeSubs = Array.isArray(assignmentSubs) ? assignmentSubs : [];

  const getSub = (aId) =>
    safeSubs.find((s) => s.assignmentId === aId && s.userId === user?.id);
  const getAllSubs = (aId) => safeSubs.filter((s) => s.assignmentId === aId);

  // ── Student: submit assignment ────────────────────────────────────────────
  const handleStudentSubmit = (assignment) => {
    if (!fileName.trim()) {
      showToast("Enter a filename", "error");
      return;
    }
    submitAssignment({
      assignmentId: assignment.id,
      userId: user.id,
      userName: user.name,
      fileName: fileName.trim(),
      submittedAt: new Date().toISOString(),
      marks: null,
      feedback: null,
      graded: false,
    });
    setUploadModal(null);
    setFileName("");
  };

  // ── Instructor: grade submission ──────────────────────────────────────────
  const handleGrade = (aId, uId) => {
    if (!gradeInput.marks) {
      showToast("Enter marks", "error");
      return;
    }
    gradeAssignment(aId, uId, Number(gradeInput.marks), gradeInput.feedback);
    setGrading(null);
    setGradeInput({ marks: "", feedback: "" });
  };

  // ── Instructor: create new assignment ─────────────────────────────────────
  const handleCreate = () => {
    if (!newForm.title.trim()) {
      showToast("Enter assignment title", "error");
      return;
    }
    if (!newForm.due) {
      showToast("Select a due date", "error");
      return;
    }
    if (!newForm.description.trim()) {
      showToast("Enter description", "error");
      return;
    }

    const newAssignment = {
      id: Date.now(),
      title: newForm.title.trim(),
      courseId: newForm.courseId,
      course: newForm.course,
      due: newForm.due,
      maxMarks: Number(newForm.maxMarks) || 100,
      description: newForm.description.trim(),
    };
    setAssignments((prev) => [...prev, newAssignment]);
    setShowCreate(false);
    setNewForm({
      title: "",
      courseId: 1,
      course: "Complete React.js Mastery",
      due: "",
      maxMarks: 100,
      description: "",
    });
    showToast("📂 Assignment created successfully!");
  };

  // ── Instructor: delete assignment ─────────────────────────────────────────
  const handleDelete = (id) => {
    setAssignments((prev) => prev.filter((a) => a.id !== id));
    setDeleteConfirm(null);
    showToast("🗑 Assignment deleted", "info");
  };

  // ── Stats ─────────────────────────────────────────────────────────────────
  const stats = isInstructor
    ? [
        { label: "Total", value: assignments.length, color: theme.accent },
        {
          label: "Submissions",
          value: safeSubs.length,
          color: theme.accentGreen,
        },
        {
          label: "Graded",
          value: safeSubs.filter((s) => s.graded).length,
          color: theme.accentAmber,
        },
        {
          label: "Pending",
          value: safeSubs.filter((s) => !s.graded).length,
          color: theme.accentAlt,
        },
      ]
    : [
        { label: "Total", value: assignments.length, color: theme.accent },
        {
          label: "Submitted",
          value: assignments.filter((a) => getSub(a.id)).length,
          color: theme.accentGreen,
        },
        {
          label: "Pending",
          value: assignments.filter((a) => !getSub(a.id)).length,
          color: theme.accentAmber,
        },
        {
          label: "Graded",
          value: assignments.filter((a) => getSub(a.id)?.graded).length,
          color: theme.accentAlt,
        },
      ];

  return (
    <div className="page-wrapper">
      {/* ── Delete Confirm Dialog ── */}
      {deleteConfirm && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.75)",
            zIndex: 2000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <div
            style={{
              background: theme.bgCard,
              border: `1px solid ${theme.border}`,
              borderRadius: 20,
              padding: 36,
              maxWidth: 380,
              width: "100%",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: 48, marginBottom: 14 }}>🗑️</div>
            <h3
              style={{
                fontFamily: theme.fontDisplay,
                fontSize: 20,
                fontWeight: 700,
                marginBottom: 10,
              }}
            >
              Delete Assignment?
            </h3>
            <p
              style={{
                color: theme.textMuted,
                marginBottom: 24,
                lineHeight: 1.6,
              }}
            >
              "
              <strong style={{ color: theme.text }}>
                {deleteConfirm.title}
              </strong>
              " will be permanently deleted. This cannot be undone.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <Button
                variant="danger"
                onClick={() => handleDelete(deleteConfirm.id)}
              >
                Yes, Delete
              </Button>
              <Button
                variant="secondary"
                onClick={() => setDeleteConfirm(null)}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── Header ── */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 28,
        }}
      >
        <div>
          <h2
            style={{
              fontFamily: theme.fontDisplay,
              fontSize: 24,
              fontWeight: 800,
              marginBottom: 4,
            }}
          >
            📂 Assignments
          </h2>
          <p style={{ color: theme.textMuted }}>
            {isInstructor
              ? "Create, manage and grade student submissions"
              : "Submit your assignments on time"}
          </p>
        </div>
        {/* Instructor: Create button */}
        {isInstructor && (
          <Button onClick={() => setShowCreate(true)}>
            ➕ Create Assignment
          </Button>
        )}
      </div>

      {/* ── Stats Row ── */}
      <div
        style={{ display: "flex", gap: 16, marginBottom: 28, flexWrap: "wrap" }}
      >
        {stats.map((s) => (
          <div
            key={s.label}
            style={{
              background: theme.bgCard,
              border: `1px solid ${theme.border}`,
              borderRadius: 14,
              padding: "16px 22px",
              flex: 1,
              minWidth: 120,
            }}
          >
            <div
              style={{
                fontFamily: theme.fontDisplay,
                fontSize: 32,
                fontWeight: 800,
                color: s.color,
              }}
            >
              {s.value}
            </div>
            <div style={{ fontSize: 12, color: theme.textMuted, marginTop: 4 }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* ── CREATE ASSIGNMENT FORM (instructor only) ── */}
      {showCreate && isInstructor && (
        <Card
          style={{
            marginBottom: 28,
            padding: 28,
            border: `1px solid ${theme.accent}44`,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 20,
            }}
          >
            <h3
              style={{
                fontFamily: theme.fontDisplay,
                fontSize: 18,
                fontWeight: 700,
              }}
            >
              ➕ New Assignment
            </h3>
            <button
              onClick={() => setShowCreate(false)}
              style={{
                background: theme.bgElevated,
                border: `1px solid ${theme.border}`,
                borderRadius: 8,
                padding: "6px 12px",
                color: theme.textMuted,
                cursor: "pointer",
                fontSize: 16,
              }}
            >
              ✕
            </button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 16,
              marginBottom: 16,
            }}
          >
            {/* Title */}
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: 13,
                  color: theme.textMuted,
                  marginBottom: 6,
                  fontWeight: 500,
                }}
              >
                Assignment Title *
              </label>
              <input
                value={newForm.title}
                onChange={(e) =>
                  setNewForm((p) => ({ ...p, title: e.target.value }))
                }
                placeholder="e.g. Final React Project"
                style={{
                  width: "100%",
                  background: theme.bgElevated,
                  border: `1px solid ${theme.border}`,
                  borderRadius: 10,
                  padding: "10px 14px",
                  color: theme.text,
                  fontSize: 14,
                  fontFamily: theme.fontBody,
                }}
              />
            </div>

            {/* Course */}
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: 13,
                  color: theme.textMuted,
                  marginBottom: 6,
                  fontWeight: 500,
                }}
              >
                Course *
              </label>
              <select
                value={newForm.courseId}
                onChange={(e) => {
                  const selected = COURSES_LIST.find(
                    (c) => c.id === Number(e.target.value),
                  );
                  setNewForm((p) => ({
                    ...p,
                    courseId: Number(e.target.value),
                    course: selected?.title || "",
                  }));
                }}
                style={{
                  width: "100%",
                  background: theme.bgElevated,
                  border: `1px solid ${theme.border}`,
                  borderRadius: 10,
                  padding: "10px 14px",
                  color: theme.text,
                  fontSize: 14,
                  fontFamily: theme.fontBody,
                }}
              >
                {COURSES_LIST.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Due Date */}
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: 13,
                  color: theme.textMuted,
                  marginBottom: 6,
                  fontWeight: 500,
                }}
              >
                Due Date *
              </label>
              <input
                type="date"
                value={newForm.due}
                onChange={(e) =>
                  setNewForm((p) => ({ ...p, due: e.target.value }))
                }
                style={{
                  width: "100%",
                  background: theme.bgElevated,
                  border: `1px solid ${theme.border}`,
                  borderRadius: 10,
                  padding: "10px 14px",
                  color: theme.text,
                  fontSize: 14,
                  fontFamily: theme.fontBody,
                }}
              />
            </div>

            {/* Max Marks */}
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: 13,
                  color: theme.textMuted,
                  marginBottom: 6,
                  fontWeight: 500,
                }}
              >
                Max Marks
              </label>
              <input
                type="number"
                value={newForm.maxMarks}
                onChange={(e) =>
                  setNewForm((p) => ({ ...p, maxMarks: e.target.value }))
                }
                min={1}
                max={1000}
                style={{
                  width: "100%",
                  background: theme.bgElevated,
                  border: `1px solid ${theme.border}`,
                  borderRadius: 10,
                  padding: "10px 14px",
                  color: theme.text,
                  fontSize: 14,
                  fontFamily: theme.fontBody,
                }}
              />
            </div>
          </div>

          {/* Description */}
          <div style={{ marginBottom: 20 }}>
            <label
              style={{
                display: "block",
                fontSize: 13,
                color: theme.textMuted,
                marginBottom: 6,
                fontWeight: 500,
              }}
            >
              Description / Instructions *
            </label>
            <textarea
              value={newForm.description}
              onChange={(e) =>
                setNewForm((p) => ({ ...p, description: e.target.value }))
              }
              rows={3}
              placeholder="What should students submit? Provide clear instructions..."
              style={{
                width: "100%",
                background: theme.bgElevated,
                border: `1px solid ${theme.border}`,
                borderRadius: 10,
                padding: "12px 14px",
                color: theme.text,
                fontSize: 14,
                fontFamily: theme.fontBody,
                resize: "none",
              }}
            />
          </div>

          {/* Actions */}
          <div style={{ display: "flex", gap: 12 }}>
            <Button onClick={handleCreate}>📂 Publish Assignment</Button>
            <Button variant="secondary" onClick={() => setShowCreate(false)}>
              Cancel
            </Button>
          </div>
        </Card>
      )}

      {/* ── ASSIGNMENT LIST ── */}
      {assignments.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 0" }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>📭</div>
          <h3
            style={{
              fontFamily: theme.fontDisplay,
              fontSize: 20,
              marginBottom: 8,
            }}
          >
            No assignments yet
          </h3>
          {isInstructor && (
            <Button
              onClick={() => setShowCreate(true)}
              style={{ marginTop: 8 }}
            >
              Create First Assignment
            </Button>
          )}
        </div>
      ) : (
        assignments.map((a) => {
          const sub = getSub(a.id);
          const allSubs = getAllSubs(a.id);
          const daysLeft = Math.ceil(
            (new Date(a.due) - new Date()) / (1000 * 60 * 60 * 24),
          );
          const isUrgent = daysLeft <= 3 && daysLeft > 0;
          const isOverdue = daysLeft <= 0;
          const gradeData =
            sub?.marks != null
              ? getGrade((sub.marks / a.maxMarks) * 100)
              : null;

          return (
            <Card
              key={a.id}
              style={{
                marginBottom: 16,
                padding: "22px 26px",
                borderColor: isUrgent ? `${theme.accentAlt}44` : undefined,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                }}
              >
                <div style={{ flex: 1 }}>
                  {/* Title + badges */}
                  <div
                    style={{
                      display: "flex",
                      gap: 10,
                      alignItems: "center",
                      marginBottom: 8,
                      flexWrap: "wrap",
                    }}
                  >
                    <h3
                      style={{
                        fontFamily: theme.fontDisplay,
                        fontSize: 17,
                        fontWeight: 700,
                      }}
                    >
                      {a.title}
                    </h3>
                    {isUrgent && (
                      <Badge color={theme.accentAlt}>⚠ Due Soon</Badge>
                    )}
                    {isOverdue && (
                      <Badge color={theme.accentAlt}>⛔ Overdue</Badge>
                    )}
                  </div>

                  <p
                    style={{
                      fontSize: 13,
                      color: theme.textMuted,
                      marginBottom: 8,
                    }}
                  >
                    📚 {a.course}
                  </p>
                  <p
                    style={{
                      fontSize: 13,
                      color: theme.textMuted,
                      lineHeight: 1.7,
                      marginBottom: 14,
                    }}
                  >
                    {a.description}
                  </p>

                  {/* Meta badges */}
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    <Badge
                      color={isOverdue ? theme.accentAlt : theme.textMuted}
                    >
                      📅 Due: {a.due}
                    </Badge>
                    <Badge color={theme.accent}>Max: {a.maxMarks} marks</Badge>
                    {!isOverdue && daysLeft > 0 && (
                      <Badge
                        color={isUrgent ? theme.accentAlt : theme.accentAmber}
                      >
                        {daysLeft} days left
                      </Badge>
                    )}
                  </div>

                  {/* ── STUDENT: submission status ── */}
                  {!isInstructor && sub && (
                    <div
                      style={{
                        marginTop: 14,
                        padding: "14px 16px",
                        background: `${theme.accentGreen}10`,
                        border: `1px solid ${theme.accentGreen}33`,
                        borderRadius: 12,
                      }}
                    >
                      <div
                        style={{ display: "flex", gap: 10, flexWrap: "wrap" }}
                      >
                        <Badge color={theme.accentGreen}>✅ Submitted</Badge>
                        <Badge color={theme.accent}>📎 {sub.fileName}</Badge>
                        {sub.graded && gradeData && (
                          <>
                            <Badge color={gradeData.color}>
                              Score: {sub.marks}/{a.maxMarks}
                            </Badge>
                            <Badge color={gradeData.color}>
                              Grade: {gradeData.grade}
                            </Badge>
                          </>
                        )}
                        {!sub.graded && (
                          <Badge color={theme.accentAmber}>
                            ⏳ Awaiting grade
                          </Badge>
                        )}
                      </div>
                      {sub.feedback && (
                        <p
                          style={{
                            fontSize: 13,
                            color: theme.textMuted,
                            marginTop: 8,
                          }}
                        >
                          💬 Feedback: {sub.feedback}
                        </p>
                      )}
                    </div>
                  )}

                  {/* ── INSTRUCTOR: all submissions ── */}
                  {isInstructor && (
                    <div style={{ marginTop: 14 }}>
                      {allSubs.length === 0 ? (
                        <p
                          style={{
                            fontSize: 13,
                            color: theme.textDim,
                            fontStyle: "italic",
                          }}
                        >
                          No submissions yet.
                        </p>
                      ) : (
                        <>
                          <p
                            style={{
                              fontSize: 13,
                              color: theme.textMuted,
                              marginBottom: 8,
                              fontWeight: 600,
                            }}
                          >
                            📬 {allSubs.length} submission
                            {allSubs.length !== 1 ? "s" : ""}
                          </p>
                          {allSubs.map((s) => (
                            <div
                              key={s.userId}
                              style={{
                                display: "flex",
                                gap: 10,
                                alignItems: "center",
                                padding: "10px 14px",
                                background: theme.bgElevated,
                                borderRadius: 10,
                                marginBottom: 6,
                                flexWrap: "wrap",
                              }}
                            >
                              <div
                                style={{
                                  width: 30,
                                  height: 30,
                                  borderRadius: "50%",
                                  background: `${theme.accent}20`,
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  fontSize: 12,
                                  fontWeight: 700,
                                  color: theme.accent,
                                  fontFamily: theme.fontDisplay,
                                  flexShrink: 0,
                                }}
                              >
                                {s.userName?.[0]}
                              </div>
                              <span
                                style={{
                                  fontSize: 13,
                                  fontWeight: 600,
                                  flex: 1,
                                }}
                              >
                                {s.userName}
                              </span>
                              <Badge color={theme.accent}>
                                📎 {s.fileName}
                              </Badge>
                              {s.graded ? (
                                <Badge
                                  color={
                                    getGrade((s.marks / a.maxMarks) * 100).color
                                  }
                                >
                                  ✅ {s.marks}/{a.maxMarks}
                                </Badge>
                              ) : (
                                <Button
                                  size="sm"
                                  onClick={() =>
                                    setGrading({
                                      aId: a.id,
                                      uId: s.userId,
                                      name: s.userName,
                                      maxMarks: a.maxMarks,
                                    })
                                  }
                                >
                                  ✏ Grade
                                </Button>
                              )}
                            </div>
                          ))}
                        </>
                      )}
                    </div>
                  )}
                </div>

                {/* ── Right action buttons ── */}
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                    marginLeft: 20,
                    flexShrink: 0,
                  }}
                >
                  {/* STUDENT actions */}
                  {!isInstructor && !sub && !isOverdue && (
                    <Button size="sm" onClick={() => setUploadModal(a)}>
                      ⬆ Submit
                    </Button>
                  )}
                  {!isInstructor && sub && sub.graded && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setFeedback(sub)}
                    >
                      📋 Feedback
                    </Button>
                  )}

                  {/* INSTRUCTOR actions */}
                  {isInstructor && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() =>
                        setDeleteConfirm({ id: a.id, title: a.title })
                      }
                    >
                      🗑 Delete
                    </Button>
                  )}
                </div>
              </div>

              {/* Student upload panel */}
              {uploadModal?.id === a.id && (
                <div
                  style={{
                    marginTop: 18,
                    paddingTop: 18,
                    borderTop: `1px solid ${theme.border}`,
                  }}
                >
                  <p
                    style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}
                  >
                    📎 Upload your submission:
                  </p>
                  <div style={{ display: "flex", gap: 12 }}>
                    <div
                      style={{
                        flex: 1,
                        background: theme.bgElevated,
                        border: `2px dashed ${theme.borderLight}`,
                        borderRadius: 12,
                        padding: "18px 20px",
                        textAlign: "center",
                      }}
                    >
                      <div style={{ fontSize: 32, marginBottom: 8 }}>📎</div>
                      <input
                        type="text"
                        value={fileName}
                        onChange={(e) => setFileName(e.target.value)}
                        placeholder="Enter filename (e.g. project_final.pdf)"
                        style={{
                          background: "none",
                          border: "none",
                          color: theme.text,
                          fontSize: 13,
                          textAlign: "center",
                          width: "100%",
                          fontFamily: theme.fontBody,
                          outline: "none",
                        }}
                      />
                      <p
                        style={{
                          fontSize: 11,
                          color: theme.textDim,
                          marginTop: 6,
                        }}
                      >
                        PDF, DOC, ZIP accepted
                      </p>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 8,
                      }}
                    >
                      <Button
                        onClick={() => handleStudentSubmit(a)}
                        disabled={!fileName.trim()}
                      >
                        Submit
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => {
                          setUploadModal(null);
                          setFileName("");
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </Card>
          );
        })
      )}

      {/* ── GRADING MODAL ── */}
      {grading && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.75)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <div
            style={{
              background: theme.bgCard,
              border: `1px solid ${theme.border}`,
              borderRadius: 20,
              padding: 32,
              maxWidth: 460,
              width: "100%",
            }}
          >
            <h3
              style={{
                fontFamily: theme.fontDisplay,
                fontSize: 20,
                fontWeight: 700,
                marginBottom: 6,
              }}
            >
              ✏ Grade Submission
            </h3>
            <p
              style={{ color: theme.textMuted, fontSize: 14, marginBottom: 24 }}
            >
              Student:{" "}
              <strong style={{ color: theme.text }}>{grading.name}</strong>
            </p>

            <div style={{ marginBottom: 16 }}>
              <label
                style={{
                  display: "block",
                  fontSize: 13,
                  color: theme.textMuted,
                  marginBottom: 6,
                  fontWeight: 500,
                }}
              >
                Marks (out of {grading.maxMarks})
              </label>
              <input
                type="number"
                max={grading.maxMarks}
                min={0}
                value={gradeInput.marks}
                onChange={(e) =>
                  setGradeInput((p) => ({ ...p, marks: e.target.value }))
                }
                placeholder={`Enter marks out of ${grading.maxMarks}`}
                style={{
                  width: "100%",
                  background: theme.bgElevated,
                  border: `1px solid ${theme.border}`,
                  borderRadius: 10,
                  padding: "11px 14px",
                  color: theme.text,
                  fontSize: 15,
                  fontFamily: theme.fontBody,
                }}
              />
              {gradeInput.marks && (
                <div style={{ marginTop: 8, display: "flex", gap: 10 }}>
                  {(() => {
                    const pct = Math.round(
                      (gradeInput.marks / grading.maxMarks) * 100,
                    );
                    const { grade, color } = getGrade(pct);
                    return (
                      <>
                        <Badge color={color}>Grade: {grade}</Badge>
                        <Badge color={color}>{pct}%</Badge>
                      </>
                    );
                  })()}
                </div>
              )}
            </div>

            <div style={{ marginBottom: 24 }}>
              <label
                style={{
                  display: "block",
                  fontSize: 13,
                  color: theme.textMuted,
                  marginBottom: 6,
                  fontWeight: 500,
                }}
              >
                Feedback (optional)
              </label>
              <textarea
                value={gradeInput.feedback}
                onChange={(e) =>
                  setGradeInput((p) => ({ ...p, feedback: e.target.value }))
                }
                rows={4}
                placeholder="Provide constructive feedback to the student..."
                style={{
                  width: "100%",
                  background: theme.bgElevated,
                  border: `1px solid ${theme.border}`,
                  borderRadius: 10,
                  padding: "11px 14px",
                  color: theme.text,
                  fontSize: 14,
                  fontFamily: theme.fontBody,
                  resize: "none",
                  lineHeight: 1.6,
                }}
              />
            </div>

            <div style={{ display: "flex", gap: 12 }}>
              <Button
                fullWidth
                onClick={() => handleGrade(grading.aId, grading.uId)}
              >
                ✅ Submit Grade
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setGrading(null);
                  setGradeInput({ marks: "", feedback: "" });
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── FEEDBACK MODAL (student) ── */}
      {feedback && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.75)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <div
            style={{
              background: theme.bgCard,
              border: `1px solid ${theme.border}`,
              borderRadius: 20,
              padding: 32,
              maxWidth: 460,
              width: "100%",
            }}
          >
            <h3
              style={{
                fontFamily: theme.fontDisplay,
                fontSize: 20,
                fontWeight: 700,
                marginBottom: 20,
              }}
            >
              📋 Assignment Feedback
            </h3>
            <div
              style={{
                background: theme.bgElevated,
                borderRadius: 14,
                padding: 20,
                marginBottom: 20,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 14,
                }}
              >
                <span style={{ color: theme.textMuted, fontSize: 14 }}>
                  Your Score
                </span>
                <div>
                  {(() => {
                    const { grade, color } = getGrade(
                      (feedback.marks / 100) * 100,
                    );
                    return (
                      <span
                        style={{
                          fontFamily: theme.fontDisplay,
                          fontSize: 28,
                          fontWeight: 800,
                          color,
                        }}
                      >
                        {feedback.marks}/100 — {grade}
                      </span>
                    );
                  })()}
                </div>
              </div>
              <div
                style={{
                  height: 1,
                  background: theme.border,
                  marginBottom: 14,
                }}
              />
              <p
                style={{
                  fontSize: 14,
                  color: theme.textMuted,
                  lineHeight: 1.8,
                }}
              >
                {feedback.feedback || "No feedback provided."}
              </p>
            </div>
            <Button fullWidth onClick={() => setFeedback(null)}>
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssignmentsPage;
