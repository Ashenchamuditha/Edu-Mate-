import { Helmet } from 'react-helmet-async';
import { useEffect, useState } from 'react';
import { Card, Col, Row, Spin, Typography, Empty, Avatar } from 'antd';
import { BookOutlined, UserOutlined, TeamOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { CourseModuleResponse } from '../../api/types';
import { getLoggedInUser } from '../../utils/authUtils';
import { getStudentCourses } from '../../api/services/students';
import { PATH_STUDENT } from '../../constants/routes';


const { Title, Text } = Typography;

export const StudentCourses = () => {
  const [courses, setCourses] = useState<CourseModuleResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const studentId = getLoggedInUser()?.id; // Assuming you have a function to get the logged-in user's ID

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        // Replace 3 with actual student ID from auth context
        const response = await getStudentCourses(studentId);
        setCourses(response.data);
      } catch (error) {
        console.error('Failed to fetch courses:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const handleCourseClick = (courseId: number) => {
    navigate(`${PATH_STUDENT.course_details}/${courseId}`);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      <Helmet>
        <title>My Courses</title>
      </Helmet>

      <Title level={2} style={{ marginBottom: '24px' }}>My Enrolled Courses</Title>

      {courses.length === 0 ? (
        <Empty description="No courses enrolled yet" />
      ) : (
        <Row gutter={[24, 24]}>
          {courses.map((course) => (
            <Col xs={24} sm={12} md={8} lg={6} key={course.id}>
              <Card
                hoverable
                style={{ height: '100%' }}
                onClick={() => handleCourseClick(course.id)}
                cover={
                  <div style={{ 
                    background: '#f5f5f5', 
                    padding: '24px', 
                    textAlign: 'center',
                    height: '120px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <BookOutlined style={{ fontSize: '48px', color: '#1890ff' }} />
                  </div>
                }
              >
                <Card.Meta
                  title={course.name}
                  description={
                    <div>
                      <p><strong>Module Code:</strong> {course.moduleCode}</p>
                      <div style={{ display: 'flex', alignItems: 'center', marginTop: '8px' }}>
                        <UserOutlined style={{ marginRight: '8px' }} />
                        <Text>{`${course.lecturer.firstName} ${course.lecturer.lastName}`}</Text>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', marginTop: '8px' }}>
                        <TeamOutlined style={{ marginRight: '8px' }} />
                        <Text>{course.studentGroup.name}</Text>
                      </div>
                    </div>
                  }
                />
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
};
