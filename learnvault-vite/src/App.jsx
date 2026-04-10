import React, { useState } from "react";
import { AppProvider, useApp } from "./context/AppContext";
import MainLayout from "./components/layout/MainLayout";
import ToastContainer from "./components/common/Toast";
import PaymentModal from "./components/payment/PaymentModal";
import CertificateModal from "./components/dashboard/CertificateModal";

import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import CoursesPage from "./pages/CoursesPage";
import CourseDetailPage from "./pages/CourseDetailPage";
import MyCoursesPage from "./pages/MyCoursesPage";
import ProfilePage from "./pages/ProfilePage";
import AIChatPage from "./pages/AIChatPage";
import LiveClassesPage from "./pages/LiveClassesPage";
import ForumPage from "./pages/ForumPage";
import QuizPage from "./pages/QuizPage";
import LeaderboardPage from "./pages/LeaderboardPage";
import AssignmentsPage from "./pages/AssignmentsPage";
import AdminPage from "./pages/AdminPage";
import CreateCoursePage from "./pages/CreateCoursePage";

const InnerApp = () => {
  const { user, enrollCourse, isEnrolled } = useApp();
  const [page, setPage] = useState("dashboard");
  const [activeCourse, setActiveCourse] = useState(null);
  const [payModal, setPayModal] = useState({ open: false, course: null });
  const [certModal, setCertModal] = useState({ open: false, course: null });

  const navigate = (p) => {
    if (p !== "course-detail") setActiveCourse(null);
    setPage(p);
    window.scrollTo(0, 0);
  };

  const handleViewCourse = (course) => {
    setActiveCourse(course);
    setPage("course-detail");
    window.scrollTo(0, 0);
  };

  const handleEnroll = (course) => {
    if (isEnrolled(course.id)) {
      handleViewCourse(course);
      return;
    }
    setPayModal({ open: true, course });
  };

  const handlePaySuccess = (course) => {
    enrollCourse(course.id);
    setActiveCourse(course);
    setPage("course-detail");
  };

  if (!user) return <LoginPage />;

  const renderPage = () => {
    switch (page) {
      case "dashboard":
        return (
          <DashboardPage
            onNavigate={navigate}
            onViewCourse={handleViewCourse}
          />
        );
      case "courses":
        return (
          <CoursesPage
            onEnroll={handleEnroll}
            onViewCourse={handleViewCourse}
          />
        );
      case "course-detail":
        return activeCourse ? (
          <CourseDetailPage
            course={activeCourse}
            onBack={() => navigate("courses")}
            onEnroll={handleEnroll}
            onCertificate={(c) => setCertModal({ open: true, course: c })}
          />
        ) : null;
      case "my-courses":
        return (
          <MyCoursesPage
            onViewCourse={handleViewCourse}
            onCertificate={(c) => setCertModal({ open: true, course: c })}
          />
        );
      case "profile":
        return <ProfilePage />;
      case "ai-chat":
        return <AIChatPage />;
      case "live-classes":
        return <LiveClassesPage />;
      case "forum":
        return <ForumPage />;
      case "quiz":
        return <QuizPage />;
      case "leaderboard":
        return <LeaderboardPage />;
      case "assignments":
        return <AssignmentsPage />;
      case "admin":
        return <AdminPage />;
      case "create-course":
        return <CreateCoursePage onNavigate={navigate} />;
      default:
        return (
          <DashboardPage
            onNavigate={navigate}
            onViewCourse={handleViewCourse}
          />
        );
    }
  };

  return (
    <>
      <MainLayout
        activePage={page}
        onNavigate={navigate}
        courseTitle={activeCourse?.title}
      >
        {renderPage()}
      </MainLayout>
      <PaymentModal
        isOpen={payModal.open}
        course={payModal.course}
        onClose={() => setPayModal({ open: false, course: null })}
        onSuccess={handlePaySuccess}
      />
      <CertificateModal
        isOpen={certModal.open}
        course={certModal.course}
        user={user}
        onClose={() => setCertModal({ open: false, course: null })}
      />
      <ToastContainer />
    </>
  );
};

const App = () => (
  <AppProvider>
    <InnerApp />
  </AppProvider>
);
export default App;
