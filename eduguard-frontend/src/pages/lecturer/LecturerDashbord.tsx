import { Card, Col, message, Row, Spin } from 'antd';
import { Helmet } from 'react-helmet-async';
import { getLoggedInUser } from '../../utils/authUtils';
import { PageHeader } from '../../components';
import { 
  HomeOutlined, 
  PieChartOutlined,
  RightOutlined,
  LoadingOutlined
} from '@ant-design/icons';
import { useEffect, useState } from 'react';
import { getMyCourses } from '../../api/services/lms';
import { useNavigate } from 'react-router-dom';
import { PATH_LECTURER } from '../../constants/routes';

export const LecturerDashBoardPage = () => {
  const loggedInUser = getLoggedInUser();
  if (!loggedInUser) {
    message.error('You must be logged in to perform this action.');
    return null;
  }
  
  const [coursesData, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const navigate = useNavigate();

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const response = await getMyCourses();
      const allCourses = response.data;

      const filteredCourses = allCourses
        .sort((a, b) => b.id - a.id)
        .slice(0, 5);
  
      console.log("Filtered Courses:", filteredCourses);
      setCourses(filteredCourses);
    } catch (error) {
      message.error("Error fetching courses");
      console.log(error);
    } finally {
      setLoading(false);
    }
  };
  

  useEffect(()=>{
    fetchCourses();
  },[]); 
  
  const renderRecentlyAddedCourses = () => (
    <Row gutter={[16, 16]}>
      {coursesData.map((course) => (
        <Col span={8} key={course.id}>
          <Card
            bordered={false}
            hoverable
            onClick={() => navigate(`/course/${course.id}`)}
            style={{
              width: '100%',
              minHeight: '200px',
              background: 'rgba(230, 230, 255, 0.8)',
              boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
              borderRadius: '8px',
              overflow: 'hidden',
              backdropFilter: 'blur(10px)',
              cursor: 'pointer'
            }}
          >
            <h3 style={{ fontSize: '18px', marginBottom: '12px', color: '#1890ff' }}>
              {course.moduleCode} - {course.name}
            </h3>
            <div style={{ fontSize: '14px', marginBottom: '8px' }}>
              <strong>Lecturer:</strong> {course.lecturer.firstName} {course.lecturer.lastName}
            </div>
            {course.studentGroup ? (
              <div style={{ fontSize: '14px', marginBottom: '8px' }}>
                <strong>Student Group:</strong> {course.studentGroup.name}
                <div style={{ fontSize: '13px', color: '#888' }}>
                  {course.studentGroup.students?.length || 0} enrolled students
                </div>
              </div>
            ) : (
              <div style={{ fontSize: '14px', color: '#ff4d4f' }}>
                No student group assigned
              </div>
            )}
          </Card>
        </Col>
      ))}
      <Col span={8}>
        <Card
          bordered={false}
          hoverable
          onClick={() => navigate(PATH_LECTURER.courses)}
          style={{
            width: '100%',
            minHeight: '200px',
            background: 'rgba(230, 230, 255, 0.8)',
            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
            borderRadius: '8px',
            overflow: 'hidden',
            backdropFilter: 'blur(10px)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <div style={{ textAlign: 'center', color: '#1890ff' }}>
            <RightOutlined style={{ fontSize: '24px', marginBottom: '8px' }} />
            <h3>View All Courses</h3>
          </div>
        </Card>
      </Col>
    </Row>
  );

  const LecturerName = loggedInUser.firstName;

  return (
    <div>
      <Helmet>
        <title>EduMate</title>
      </Helmet>
      <PageHeader
        title={'Welcome ' + LecturerName}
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
      <Helmet>
        <title>Lecturer Dashboard</title>
      </Helmet>
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card title="Recently Added Courses">
            {loading ? <Spin indicator={<LoadingOutlined />} /> : renderRecentlyAddedCourses()}
          </Card>
        </Col>
      </Row>
    </div>
  );
};
