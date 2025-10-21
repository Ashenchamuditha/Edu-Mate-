function path(root: string, sublink: string) {
  return `${root}${sublink}`;
}
const ROOTS_LANDING = '/';
const ROOTS_STUDENT = '/student';
const ROOTS_LECTURER = '/lecturer';
const ROOTS_ADMIN = '/admin';
const ROOTS_AUTH = '/auth';
const ROOTS_DASHBOARD = '/dashboard';

export const PATH_AUTH = {
  root: ROOTS_AUTH,
  signin: path(ROOTS_AUTH, '/signin'),
  signup: path(ROOTS_AUTH, '/signup'),
  passwordReset: path(ROOTS_AUTH, '/password-reset'),
  passwordConfirm: path(ROOTS_AUTH, '/password-confirmation'),
  welcome: path(ROOTS_AUTH, '/welcome'),
  verifyEmail: path(ROOTS_AUTH, '/verify-email'),
  accountDelete: path(ROOTS_AUTH, '/account-delete'),
};

export const PATH_LANDING = {
  root: ROOTS_LANDING,
};

export const PATH_DASHBOARD = {
  root: ROOTS_DASHBOARD,
  default: path(ROOTS_DASHBOARD, '/default')
};

export const PATH_STUDENT = {
  root: ROOTS_STUDENT,
  dashboard: path(ROOTS_STUDENT, '/dashboard'),
  courses: path(ROOTS_STUDENT, '/courses'),
  course_details: path(ROOTS_STUDENT, '/course-details'),
};

export const PATH_LECTURER = {
  root: ROOTS_LECTURER,
  dashboard: path(ROOTS_LECTURER, '/dashboard'),
  courses: path(ROOTS_LECTURER, '/courses'),
  new_courses: path(ROOTS_LECTURER, '/new_courses'),
}

export const PATH_ADMIN = {
  root : ROOTS_ADMIN,
  dashboard : path(ROOTS_ADMIN, "/dashboard"),
  students: path(ROOTS_ADMIN, '/students'),
  lecturers: path(ROOTS_ADMIN, '/lecturers'),
  courses: path(ROOTS_ADMIN, '/courses'),
  new_courses: path(ROOTS_ADMIN, '/new_courses'),
  groupDetails: path(ROOTS_ADMIN, '/group-details'),
}

export const PATH_COURSE = {
  base: '/course', 
  details: '/course/:courseId', 
};


