import { createBrowserRouter, useLocation } from 'react-router-dom';
import {
  ErrorPage,
  SignInPage,
  LecturerDashBoardPage,
  CourseDetailsPage,
  SignUpPage,
  AccountDeactivePage,
  PasswordResetPage,
  VerifyEmailPage,
  WelcomePage,
  Lecturers,
  Groups,
  AllCourses,
  StudentDashboard,
  MyNewCoursePage,
  NewCoursePage,
  Courses,
  StudentCourses,
} from '../pages';

import {
  DashboardLayout,
  CommonLayout,
} from '../layouts';

import React, { ReactNode, useEffect } from 'react';

import { AuthProvider } from '../hooks/useAuth.tsx';

import {
  PATH_ADMIN,
  PATH_LECTURER,
  PATH_STUDENT,
  PATH_COURSE,
} from '../constants/routes.ts';
import { AdminDashBoard } from '../pages/admin/AdminDashBoard.tsx';
import { GroupDetails } from '../pages/admin/GroupsDetails.tsx';
import { StudentCourseDetailsPage } from '../pages/student/StudentCourseDetailsPage.tsx';

// Custom scroll restoration function
export const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth',
    }); // Scroll to the top when the location changes
  }, [pathname]);

  return null; // This component doesn't render anything
};

type PageProps = {
  children: ReactNode;
};

// Create an HOC to wrap your route components with ScrollToTop
const PageWrapper = ({ children }: PageProps) => {
  return (
    <>
      <ScrollToTop />
      {children}
    </>
  );
};

// Create the router
const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <AuthProvider> <SignInPage /></AuthProvider>
    ),
    errorElement: <ErrorPage />,
  },
  {
    path: '/auth',
    element: (
      <AuthProvider>
        <PageWrapper children={<CommonLayout />} />
      </AuthProvider>
    ),
    errorElement: <ErrorPage />,
    children: [
      {
        path: 'signup/*',
        element: <SignUpPage />,
      },
      {
        path: 'signin',
        element: (
          <AuthProvider>
            {' '}
            <SignInPage />
          </AuthProvider>
        ),
      },
      {
        path: 'welcome',
        element: <WelcomePage />,
      },
      {
        path: 'verify-email',
        element: <VerifyEmailPage />,
      },
      {
        path: 'password-reset',
        element: <PasswordResetPage />,
      },
      {
        path: 'account-delete',
        element: <AccountDeactivePage />,
      },
    ],
  },

  {
    path: PATH_LECTURER.root,
    element: <PageWrapper children={<DashboardLayout />} />,
    errorElement: <ErrorPage />,
    children: [
      {
        path: PATH_LECTURER.new_courses,
        element: <MyNewCoursePage />,
        errorElement: <ErrorPage />,
      },
      {
        path: PATH_LECTURER.courses,
        element: <Courses />,
        errorElement: <ErrorPage />,
      },
      {
        path: PATH_LECTURER.dashboard,
        element: <LecturerDashBoardPage />,
        errorElement: <ErrorPage />,
      },
    ],
  },
  {
    path: PATH_STUDENT.root,
    element: <PageWrapper children={<DashboardLayout />} />,
    errorElement: <ErrorPage />,
    children: [
      {
        path: PATH_STUDENT.dashboard,
        element: <StudentDashboard />,
        errorElement: <ErrorPage />,
      },
      {
        path: PATH_STUDENT.courses,
        element: <StudentCourses />,
        errorElement: <ErrorPage />,
      },
      {
        path: `${PATH_STUDENT.course_details}/:courseId`,
        element: <StudentCourseDetailsPage />,
        errorElement: <ErrorPage />,
      },
    ],
  },

  // Admin routes
  {
    path: PATH_ADMIN.root,
    errorElement: <ErrorPage />,
    element: <PageWrapper children={<DashboardLayout />} />,
    children: [
      {
        index: true,
        element: <AdminDashBoard />,
        errorElement: <ErrorPage />,
      },
      {
        path: PATH_ADMIN.dashboard,
        element: <AdminDashBoard />,
      },
      {
        path: PATH_ADMIN.new_courses,
        element: <NewCoursePage />,
        errorElement: <ErrorPage />,
      },
      {
        path: PATH_ADMIN.courses,
        element: <AllCourses />,
        errorElement: <ErrorPage />,
      },
      {
        path: PATH_ADMIN.students,
        errorElement: <ErrorPage />,
        children: [
          {
            index: true,
            element: <Groups />,
            errorElement: <ErrorPage />,
          },
        ],
      },
      {
        path: PATH_ADMIN.groupDetails,
        errorElement: <ErrorPage />,
        children: [
          {
            index: true,
            element: <GroupDetails />,
            errorElement: <ErrorPage />,
          },
        ],
      },
      {
        path: PATH_ADMIN.lecturers,
        element: <Lecturers />,
        errorElement: <ErrorPage />,
      },
    ],
  },
  {
    path: PATH_COURSE.base,
    element: (
      <PageWrapper>
        <DashboardLayout />
      </PageWrapper>
    ),
    errorElement: <ErrorPage />,
    children: [
      {
        path: ':courseId',
        element: <CourseDetailsPage />,
        errorElement: <ErrorPage />,
      },
    ],
  },
]);

export default router;
