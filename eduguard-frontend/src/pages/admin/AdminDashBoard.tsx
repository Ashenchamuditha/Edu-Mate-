/* eslint-disable @typescript-eslint/ban-ts-comment */
import { Col, Row } from 'antd';
import {  
  PageHeader
} from '../../components';


import {
  HomeOutlined,
  PieChartOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import { Helmet } from 'react-helmet-async';

import { getLoggedInUser } from '../../utils/authUtils';
import { AdminStatsCard } from '../../components/dashboard/AdminStatsCard';
import { getUserRoleStats } from '../../api/services/Reports';
import { useEffect, useState } from 'react';
import { StatsCard } from '../../components/dashboard/StatsCard';



export const AdminDashBoard = () => {

  const [totalStudents, setTotalStudents] = useState(0);
  const [totalLecturers, setTotalLecturers] = useState(0);
  const [roleData, setRoleData] = useState<any[]>([]);

  // get all users data
  const getUserData = async () => {
    try {
      const response = await getUserRoleStats();
      console.log(response.data);
      
      let studentCount = 0;
      let lecturerCount = 0;
      response.data.forEach((role: any) => {
        if (role.role == 'STUDENT') {
          studentCount += role.count;
        }
        else if (role.role === 'LECTURER') {
          lecturerCount = role.count;
        }
      });
      setTotalStudents(studentCount);
      setTotalLecturers(lecturerCount);

      //set role data
      // convert role data to chart data
      response.data.forEach((role: any) => {
        role.type = role.role;
        role.value = role.count
      }
      );
      setRoleData(response.data);


    } catch (error) {
      console.log(error);
    }
  }

 useEffect(() => {
    getUserData();
  }, []);


  //get user from getLoggedInUser
  const user = getLoggedInUser();

  return (
    <div>
      <Helmet>
        <title>EduMate</title>
      </Helmet>
      <PageHeader
        title={'Welcome ' + user?.firstName}
        breadcrumbs={[
          {
            title: (
              <>
                <HomeOutlined />
                <span>home</span>
              </>
            ),
            path: '/',
          },
          {
            title: (
              <>
                <PieChartOutlined />
                <span>dashboard</span>
              </>
            ),
          },
        ]}
      />
      <Row
        gutter={[
          { xs: 8, sm: 16, md: 24, lg: 32 },
          { xs: 8, sm: 16, md: 24, lg: 32 },
        ]}
      >
        <Col xs={24} sm={12} lg={8}>
    <AdminStatsCard
  title="Total Users"
  value1={totalStudents}
  value2={totalLecturers}
  icon={FileTextOutlined}
  color="#6f7ae8"
  progress={30}
  style={{ height: '100%' }}
/>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <StatsCard
            data={roleData}
            title="Role Distribution"
            style={{ height: '100%' }}
          />
        </Col>
      </Row>
    </div>
  );
};
