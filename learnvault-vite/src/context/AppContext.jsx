import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import {
  NOTIFICATIONS,
  DISCUSSIONS,
  COURSES,
  LESSONS,
  QUIZZES,
  LIVE_CLASSES,
  ASSIGNMENTS,
  USERS,
} from "../data/mockData";

const ls = {
  get: (k, fb) => {
    try {
      const v = localStorage.getItem(k);
      return v ? JSON.parse(v) : fb;
    } catch {
      return fb;
    }
  },
  set: (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {}
  },
  rm: (k) => {
    try {
      localStorage.removeItem(k);
    } catch {}
  },
};
const asArray = (v, fb = []) => (Array.isArray(v) ? v : fb);
const asObj = (v, fb = {}) =>
  v && typeof v === "object" && !Array.isArray(v) ? v : fb;

export const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  // ── Version wipe ───────────────────────────────────────────────────────────
  useEffect(() => {
    const V = "lms_v8";
    if (ls.get("lms_version", "") !== V) {
      [
        "lms_enrolled",
        "lms_progress",
        "lms_completed_lessons",
        "lms_wishlist",
        "lms_courses",
        "lms_live_classes",
        "lms_assignments_sub",
      ].forEach((k) => ls.rm(k));
      ls.set("lms_version", V);
    }
  }, []);

  // ── State ──────────────────────────────────────────────────────────────────
  const [user, setUser] = useState(() => asObj(ls.get("lms_user", null), null));
  const [users, setUsers] = useState(() =>
    asArray(ls.get("lms_users", null), USERS),
  );
  const [enrolled, setEnrolled] = useState(() =>
    asArray(ls.get("lms_enrolled", null), [1, 4]),
  );
  const [wishlist, setWishlist] = useState(() =>
    asArray(ls.get("lms_wishlist", null), [3]),
  );
  const [progress, setProgress] = useState(() =>
    asObj(ls.get("lms_progress", null), {}),
  );
  const [completedLessons, setCompletedLessons] = useState(() =>
    asObj(ls.get("lms_completed_lessons", null), {}),
  );
  const [notes, setNotes] = useState(() =>
    asObj(ls.get("lms_notes", null), {}),
  );
  const [forumPosts, setForumPosts] = useState(() =>
    asArray(ls.get("lms_forum", null), DISCUSSIONS),
  );
  const [notifications, setNotifications] = useState(() =>
    asArray(ls.get("lms_notifications", null), NOTIFICATIONS),
  );
  const [courses, setCourses] = useState(() => {
    // Sanitize: ensure lessons is always a number (not an array from old data)
    const raw = asArray(ls.get("lms_courses", null), COURSES);
    return raw.map((c) => ({
      ...c,
      lessons:
        typeof c.lessons === "number"
          ? c.lessons
          : Array.isArray(c.lessons)
            ? c.lessons.length
            : 0,
    }));
  });
  const [liveClasses, setLiveClasses] = useState(() =>
    asArray(ls.get("lms_live_classes", null), LIVE_CLASSES),
  );
  const [assignmentSubs, setAssignmentSubs] = useState(() =>
    asArray(ls.get("lms_assignments_sub", null), []),
  );
  const [toasts, setToasts] = useState([]);

  // ── Persist ────────────────────────────────────────────────────────────────
  useEffect(() => {
    ls.set("lms_user", user);
  }, [user]);
  useEffect(() => {
    ls.set("lms_users", users);
  }, [users]);
  useEffect(() => {
    ls.set("lms_enrolled", enrolled);
  }, [enrolled]);
  useEffect(() => {
    ls.set("lms_wishlist", wishlist);
  }, [wishlist]);
  useEffect(() => {
    ls.set("lms_progress", progress);
  }, [progress]);
  useEffect(() => {
    ls.set("lms_completed_lessons", completedLessons);
  }, [completedLessons]);
  useEffect(() => {
    ls.set("lms_notes", notes);
  }, [notes]);
  useEffect(() => {
    ls.set("lms_forum", forumPosts);
  }, [forumPosts]);
  useEffect(() => {
    ls.set("lms_notifications", notifications);
  }, [notifications]);
  useEffect(() => {
    ls.set("lms_courses", courses);
  }, [courses]);
  useEffect(() => {
    ls.set("lms_live_classes", liveClasses);
  }, [liveClasses]);
  useEffect(() => {
    ls.set("lms_assignments_sub", assignmentSubs);
  }, [assignmentSubs]);

  // ── Toast ──────────────────────────────────────────────────────────────────
  const showToast = useCallback((message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((p) => [...p, { id, message, type }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 3500);
  }, []);
  const removeToast = useCallback(
    (id) => setToasts((p) => p.filter((t) => t.id !== id)),
    [],
  );

  // ── Auth ───────────────────────────────────────────────────────────────────
  const login = useCallback(
    (userData) => {
      setUser(userData);
      showToast("Welcome back, " + userData.name.split(" ")[0] + "! 👋");
    },
    [showToast],
  );
  const logout = useCallback(() => {
    setUser(null);
    ls.rm("lms_user");
  }, []);

  // ── Users (admin) ──────────────────────────────────────────────────────────
  const deleteUser = useCallback(
    (id) => {
      setUsers((p) => p.filter((u) => u.id !== id));
      showToast("User deleted", "info");
    },
    [showToast],
  );
  const toggleBlockUser = useCallback(
    (id) => {
      setUsers((p) =>
        p.map((u) => {
          if (u.id !== id) return u;
          const blocked = !u.blocked;
          showToast(blocked ? "User blocked" : "User unblocked", "info");
          return { ...u, blocked };
        }),
      );
    },
    [showToast],
  );

  // ── Enrollment ────────────────────────────────────────────────────────────
  const enrollCourse = useCallback(
    (courseId) => {
      setEnrolled((p) => {
        const s = asArray(p);
        return s.includes(courseId) ? s : [...s, courseId];
      });
      setProgress((p) => {
        const s = asObj(p);
        return s[courseId] !== undefined ? s : { ...s, [courseId]: 0 };
      });
      showToast("🎉 Enrolled! Start learning now.");
    },
    [showToast],
  );
  const isEnrolled = useCallback(
    (id) => asArray(enrolled).includes(id),
    [enrolled],
  );

  // ── Wishlist ──────────────────────────────────────────────────────────────
  const toggleWishlist = useCallback(
    (id) => {
      setWishlist((p) => {
        const s = asArray(p);
        const w = s.includes(id);
        showToast(w ? "💔 Removed" : "❤️ Wishlisted", "info");
        return w ? s.filter((x) => x !== id) : [...s, id];
      });
    },
    [showToast],
  );
  const isWishlisted = useCallback(
    (id) => asArray(wishlist).includes(id),
    [wishlist],
  );

  // ── Lesson completion ─────────────────────────────────────────────────────
  const toggleLessonComplete = useCallback(
    (courseId, lessonId, total) => {
      const key = `${courseId}_${lessonId}`;
      setCompletedLessons((prev) => {
        const s = asObj(prev);
        const was = s[key] === true;
        const next = { ...s, [key]: !was };
        const done = Object.entries(next).filter(
          ([k, v]) => k.startsWith(`${courseId}_`) && v === true,
        ).length;
        setProgress((p) => ({
          ...asObj(p),
          [courseId]: total > 0 ? Math.round((done / total) * 100) : 0,
        }));
        showToast(
          !was ? "✅ Lesson complete! +10 pts" : "↩ Marked incomplete",
          "info",
        );
        return next;
      });
    },
    [showToast],
  );
  const isLessonComplete = useCallback(
    (cId, lId) => asObj(completedLessons)[`${cId}_${lId}`] === true,
    [completedLessons],
  );
  const getCourseProgress = useCallback(
    (cId) => {
      const v = asObj(progress)[cId];
      return typeof v === "number"
        ? v
        : v && typeof v.pct === "number"
          ? v.pct
          : 0;
    },
    [progress],
  );
  const updateProgress = useCallback(
    (cId, val) =>
      setProgress((p) => ({
        ...asObj(p),
        [cId]: Math.min(100, Math.max(0, val)),
      })),
    [],
  );

  // ── Notes ─────────────────────────────────────────────────────────────────
  const saveNote = useCallback(
    (lid, c) => setNotes((p) => ({ ...asObj(p), [lid]: c })),
    [],
  );
  const getNote = useCallback((lid) => asObj(notes)[lid] || "", [notes]);

  // ── Forum ─────────────────────────────────────────────────────────────────
  const addForumPost = useCallback(
    (post) => {
      setForumPosts((p) => [post, ...asArray(p)]);
      showToast("💬 Post published!");
    },
    [showToast],
  );
  const deleteForumPost = useCallback(
    (id, author, cur) => {
      if (author !== cur && cur !== "admin") {
        showToast("Can't delete others' posts", "error");
        return;
      }
      setForumPosts((p) => asArray(p).filter((x) => x.id !== id));
      showToast("🗑 Deleted", "info");
    },
    [showToast],
  );
  const likeForumPost = useCallback((id, liked, setLiked) => {
    setForumPosts((p) =>
      asArray(p).map((post) => {
        if (post.id !== id) return post;
        const isL = liked.has(id);
        setLiked((s) => {
          const n = new Set(s);
          isL ? n.delete(id) : n.add(id);
          return n;
        });
        return { ...post, likes: (post.likes || 0) + (isL ? -1 : 1) };
      }),
    );
  }, []);
  const addForumReply = useCallback(
    (pid, text, u) => {
      const reply = {
        id: Date.now(),
        user: u.name,
        avatar: u.avatar,
        text,
        time: "just now",
        likes: 0,
      };
      setForumPosts((p) =>
        asArray(p).map((post) =>
          post.id === pid
            ? {
                ...post,
                replies: (post.replies || 0) + 1,
                replyList: [...(post.replyList || []), reply],
              }
            : post,
        ),
      );
      showToast("💬 Reply posted!");
    },
    [showToast],
  );

  // ── Courses (instructor/admin) ─────────────────────────────────────────────
  const addCourse = useCallback(
    (course) => {
      setCourses((p) => [...asArray(p), course]);
      showToast("📚 Course created!");
    },
    [showToast],
  );
  const updateCourse = useCallback(
    (id, data) => {
      setCourses((p) =>
        asArray(p).map((c) => (c.id === id ? { ...c, ...data } : c)),
      );
      showToast("✅ Course updated!");
    },
    [showToast],
  );
  const deleteCourse = useCallback(
    (id) => {
      setCourses((p) => asArray(p).filter((c) => c.id !== id));
      showToast("🗑 Course deleted", "info");
    },
    [showToast],
  );
  const approveCourse = useCallback(
    (id) => {
      setCourses((p) =>
        asArray(p).map((c) => (c.id === id ? { ...c, approved: true } : c)),
      );
      showToast("✅ Course approved!");
    },
    [showToast],
  );

  // ── Live classes ──────────────────────────────────────────────────────────
  const addLiveClass = useCallback(
    (cls) => {
      setLiveClasses((p) => [...asArray(p), cls]);
      showToast("🎥 Class scheduled!");
    },
    [showToast],
  );
  const cancelLiveClass = useCallback(
    (id) => {
      setLiveClasses((p) =>
        asArray(p).map((c) => (c.id === id ? { ...c, cancelled: true } : c)),
      );
      showToast("Class cancelled", "info");
    },
    [showToast],
  );

  // ── Assignments ───────────────────────────────────────────────────────────
  const submitAssignment = useCallback(
    (sub) => {
      setAssignmentSubs((p) => {
        const s = asArray(p);
        const exists = s.find(
          (x) => x.assignmentId === sub.assignmentId && x.userId === sub.userId,
        );
        return exists
          ? s.map((x) =>
              x.assignmentId === sub.assignmentId && x.userId === sub.userId
                ? sub
                : x,
            )
          : [...s, sub];
      });
      showToast("📂 Assignment submitted!");
    },
    [showToast],
  );
  const gradeAssignment = useCallback(
    (aId, uId, marks, feedback) => {
      setAssignmentSubs((p) =>
        asArray(p).map((x) =>
          x.assignmentId === aId && x.userId === uId
            ? { ...x, marks, feedback, graded: true }
            : x,
        ),
      );
      showToast("✅ Assignment graded!");
    },
    [showToast],
  );

  // ── Notifications ─────────────────────────────────────────────────────────
  const markNotificationRead = useCallback(
    (id) =>
      setNotifications((p) =>
        asArray(p).map((n) => (n.id === id ? { ...n, read: true } : n)),
      ),
    [],
  );
  const markAllRead = useCallback(
    () =>
      setNotifications((p) => asArray(p).map((n) => ({ ...n, read: true }))),
    [],
  );
  const addNotification = useCallback(
    (n) =>
      setNotifications((p) => [
        { id: Date.now(), ...n, read: false },
        ...asArray(p),
      ]),
    [],
  );
  const unreadCount = asArray(notifications).filter((n) => !n.read).length;

  const value = {
    user,
    login,
    logout,
    users,
    deleteUser,
    toggleBlockUser,
    enrolled,
    enrollCourse,
    isEnrolled,
    wishlist,
    toggleWishlist,
    isWishlisted,
    progress,
    updateProgress,
    getCourseProgress,
    completedLessons,
    toggleLessonComplete,
    isLessonComplete,
    notes,
    saveNote,
    getNote,
    forumPosts,
    addForumPost,
    deleteForumPost,
    likeForumPost,
    addForumReply,
    courses,
    addCourse,
    updateCourse,
    deleteCourse,
    approveCourse,
    liveClasses,
    addLiveClass,
    cancelLiveClass,
    assignmentSubs,
    submitAssignment,
    gradeAssignment,
    notifications,
    markNotificationRead,
    markAllRead,
    addNotification,
    unreadCount,
    toasts,
    showToast,
    removeToast,
  };

  return React.createElement(AppContext.Provider, { value }, children);
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be inside AppProvider");
  return ctx;
};
export default AppContext;
