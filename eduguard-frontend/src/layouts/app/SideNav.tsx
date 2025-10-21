import React, { useEffect, useRef, useState } from 'react';
import { ConfigProvider, Layout, Menu, MenuProps, SiderProps } from 'antd';
import {
  BankOutlined,
  DashboardOutlined,
} from '@ant-design/icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faFilePen,
  faChartColumn,
  faChalkboardUser,
  faGraduationCap,
} from '@fortawesome/free-solid-svg-icons';

import { Logo } from '../../components';
import { Link, useLocation } from 'react-router-dom';
import {
  PATH_STUDENT,
  PATH_ADMIN,
  PATH_LECTURER,
} from '../../constants/routes.ts';
import logo from '/logo.png'; // Add logo import
import { getLoggedInUser } from '../../utils/authUtils.ts';

const { Sider } = Layout;

type MenuItem = Required<MenuProps>['items'][number];

const getItem = (
  label: React.ReactNode,
  key: React.Key,
  icon?: React.ReactNode,
  children?: MenuItem[],
  type?: 'group'
): MenuItem => {
  return {
    key,
    icon,
    children,
    label,
    type,
  } as MenuItem;
};

const studentItems: MenuProps['items'] = [
  getItem(
    <Link to={PATH_STUDENT.dashboard}>DashBoard</Link>,
    'dashboard',
    <FontAwesomeIcon icon={faChartColumn} />
  ),

  getItem(<Link to={PATH_STUDENT.courses}>Courses </Link>,'courses', <FontAwesomeIcon icon={faFilePen} />)
];


// Lecturer items
const lecturerItems: MenuProps['items'] = [
  getItem(
    <Link to={PATH_LECTURER.dashboard}>DashBoard</Link>,
    'projects',
    null
  ),

  getItem('Courses', 'course', null, [], 'group'),

  getItem('Courses', 'courseList', <BankOutlined />, [
    getItem(<Link to={PATH_LECTURER.courses}>All Courses</Link>, 'allCourses', null),
    getItem(
      <Link
        to={PATH_LECTURER.new_courses}

      >
        New Course
      </Link>,
      'new_course',
      null
    ),
  ]),

];

// admin items
const adminItems: MenuProps['items'] = [
  getItem(
    <Link to={PATH_ADMIN.dashboard}>DashBoard</Link>,
    'projects',
    <DashboardOutlined />
  ),

  getItem('Courses', 'course', null, [], 'group'),

  getItem('Courses', 'courseList', <BankOutlined />, [
    getItem(<Link to={PATH_ADMIN.courses}>All Courses</Link>, 'allCourses', null),
    getItem(
      <Link
        to={PATH_ADMIN.new_courses}
        onClick={() => {
          sessionStorage.removeItem('courseId'); // Clear courseId from sessionStorage
        }}
      >
        New Course
      </Link>,
      'new_course',
      null
    ),
  ]),

  getItem('Lecturers', 'lecturers', null, [], 'group'),
  getItem(
    <Link to={PATH_ADMIN.lecturers}>All Lecturers</Link>,
    'Lecturers',
    <FontAwesomeIcon icon={faChalkboardUser} />
  ),

  getItem('Studuents', 'studuents', null, [], 'group'),

  getItem(
    <Link to={PATH_ADMIN.students}>Students</Link>,
    'studuents',
    <FontAwesomeIcon icon={faGraduationCap} />
  ),
];

const rootSubmenuKeys = ['dashboards', 'corporate', 'user-profile'];

type SideNavProps = SiderProps;

const SideNav = ({ ...others }: SideNavProps) => {
  const nodeRef = useRef(null);
  const { pathname } = useLocation();
  const [openKeys, setOpenKeys] = useState(['']);
  const [current, setCurrent] = useState('');

  // set the state of the items as empty menu items
  const [items, setItems] = useState<MenuProps['items']>([]);

  const onClick: MenuProps['onClick'] = (e) => {
    console.log('click ', e);
  };

  const onOpenChange: MenuProps['onOpenChange'] = (keys: string[]) => {
    const latestOpenKey = keys.find((key) => openKeys.indexOf(key) === -1);
    if (latestOpenKey && rootSubmenuKeys.indexOf(latestOpenKey!) === -1) {
      setOpenKeys(keys);
    } else {
      setOpenKeys(latestOpenKey ? [latestOpenKey] : []);
    }
  };

  useEffect(() => {
    const paths = pathname.split('/');
    setOpenKeys(paths);
    setCurrent(paths[paths.length - 1]);
  }, [pathname]);

  const loggedInUser = getLoggedInUser();
  console.log('loggedInUser', loggedInUser);
  useEffect(() => {
    if (loggedInUser.role.includes('LECTURER')) {
      setItems(lecturerItems);
    } else if (loggedInUser.role.includes('STUDENT')) {
      setItems(studentItems);
    } else if (loggedInUser.role.includes('ADMIN')) {
      setItems(adminItems);
    }
  }, [pathname]);

  return (
    <Sider ref={nodeRef} breakpoint="lg" collapsedWidth="0" {...others}>
      <Logo
        color="black"
        asLink
        href={logo}
        justify="center"
        gap="small"
        imgSize={{ h: 28, w: 40 }}
        style={{ padding: '1rem 0' }}
      />
      <ConfigProvider
      >
        {
          <Menu
            mode="inline"
            items={items}
            onClick={onClick}
            openKeys={openKeys}
            onOpenChange={onOpenChange}
            selectedKeys={[current]}
            style={{ border: 'none' }}
          />
        }
      </ConfigProvider>
    </Sider>
  );
};

export default SideNav;
