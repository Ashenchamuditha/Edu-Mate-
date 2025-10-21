import { useEffect, useState } from 'react';
import {
  Card,
  Row,
  Col,
  Typography,
  Avatar,
  List,
  Space,
  Statistic,
  Tag,
  Empty,
  Skeleton,
  Alert,
  message,
  Button,
} from 'antd';
import { useNavigate } from 'react-router-dom';
import {
  UserOutlined,
  BookOutlined,
  MessageOutlined,
  FileOutlined,
  TeamOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { getLoggedInUser } from '../../utils/authUtils';
import {
  getStudentCourses,
  getStudentProfile,
} from '../../api/services/students';
import { CourseModuleResponse, StudentProfile, ChatMessage } from '../../api/types';
import { PATH_STUDENT } from '../../constants/routes';
import { getStudentChatHistory } from '../../api/services/AIAssistant';

const { Title, Text } = Typography;

export const StudentDashboard = () => {
  const [courses, setCourses] = useState<CourseModuleResponse[]>([]);
  const [profile, setProfile] = useState<StudentProfile | null>(null);  const [chatHistory, setChatHistory] = useState<Array<{
    courseId: number;
    courseName: string;
    messages: ChatMessage[];
  }>>([]);
  const [courseMaterials, setCourseMaterials] = useState<{ [key: string]: any }>(
    {}
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const user = getLoggedInUser();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      await fetchCourses(); // Fetch courses first since we need them for processing materials
      const results = await Promise.allSettled([
        fetchProfile(),
        fetchAllChatHistories(),
      ]);
      console.log('Profile and chat histories fetched:', results);
      
      // Process materials from courses data
      processMaterials();
      
      const errors: string[] = [];
      results.forEach((result, index) => {
        if (result.status === 'rejected') {
          const components = ['profile', 'chat histories'];
          errors.push(`Failed to load ${components[index]}`);
        }
      });

      if (errors.length > 0) {
        setError(errors.join(', '));
        message.error('Some data failed to load. Please refresh the page.');
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      setError('Failed to load dashboard data');
      message.error('Failed to load dashboard data. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  };

  const fetchCourses = async () => {
    try {
      const response = await getStudentCourses(user?.id || 0);
      const recentCourses = response.data
        .sort((a, b) => b.id - a.id)
        .slice(0, 4);
      setCourses(recentCourses);
      return recentCourses;
    } catch (error) {
      console.error('Failed to fetch courses:', error);
    }
  };

  const fetchProfile = async () => {
    try {
      const response = await getStudentProfile();
      setProfile(response.data);
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    }
  };
  const fetchAllChatHistories = async () => {
    if (!user?.id) {
      console.error('No user ID available');
      return;
    }

    try {
      const chatPromises = courses.map(async (course) => {
        try {
          const response = await getStudentChatHistory(user.id, course.id);
          return {
            courseId: course.id,
            messages: response.data.chat_histories,
            courseName: course.name // Include course name for easier reference
          };
        } catch (error) {
          console.error(`Failed to fetch chat history for course ${course.name} (${course.id}):`, error);
          message.warning(`Failed to load chat history for ${course.name}`);
          return null;
        }
      });

      const results = await Promise.all(chatPromises);
      const validHistories = results
        .filter((result): result is NonNullable<typeof result> => result !== null)
        .sort((a, b) => {
          // Sort by most recent message
          const aLatest = a.messages[a.messages.length - 1]?.timestamp || '';
          const bLatest = b.messages[b.messages.length - 1]?.timestamp || '';
          return new Date(bLatest).getTime() - new Date(aLatest).getTime();
        });

      setChatHistory(validHistories);
    } catch (error) {
      console.error('Failed to fetch chat histories:', error);
      message.error('Failed to load chat histories');
    }
  };
  const processMaterials = () => {
    try {
      // Process PDF paths from courses data
      const materialsMap = courses.reduce((acc, course) => {
        acc[course.id] = course.pdfPaths || [];
        return acc;
      }, {} as { [key: string]: string[] });
      
      setCourseMaterials(materialsMap);
    } catch (error) {
      console.error('Failed to process course materials:', error);
      message.error('Failed to process course materials');
    }
  };
  const getTotalChatMessages = () => {
    return chatHistory.reduce((total, history) => {
      // Count both user messages and bot responses as interactions
      const messageCount = history.messages?.length || 0;
      return total + messageCount;
    }, 0);
  };

  const getTotalExpectedMaterials = () => {
    // Sum up all available materials across courses
    return courses.reduce((total, course) => total + (course.pdfPaths?.length || 0), 0);
  };

  const getTotalMaterials = () => {
    return Object.values(courseMaterials).reduce(
      (total, files: string[]) => total + files.length,
      0
    );
  };
  const getLatestActivities = () => {
    const allActivities = chatHistory
      .flatMap((history) =>
        (history.messages || []).map((msg) => ({
          ...msg,
          courseId: history.courseId,
          courseName: history.courseName,
          type: 'chat'
        }))
      )
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 5);

    return allActivities;
  };

  const renderStatisticCard = (title: string, value: number | string, prefix: React.ReactNode) => (
    <Col xs={24} sm={12} md={6}>
      <Card>
        {loading ? (
          <Skeleton active paragraph={false} />
        ) : (
          <Statistic title={title} value={value} prefix={prefix} />
        )}
      </Card>
    </Col>
  );

  const retrySection = async (section: 'courses' | 'profile' | 'chats' | 'materials') => {
    try {
      setLoading(true);
      switch (section) {
        case 'courses':
          await fetchCourses();
          break;
        case 'profile':
          await fetchProfile();
          break;
        case 'chats':
          await fetchAllChatHistories();
          break;
        case 'materials':
          await processMaterials();
          break;
      }
      message.success(`Successfully reloaded ${section}`);
    } catch (error) {
      console.error(`Failed to reload ${section}:`, error);
      message.error(`Failed to reload ${section}`);
    } finally {
      setLoading(false);
    }
  };
  const renderCard = (
    title: string, 
    content: React.ReactNode, 
    retrySectionName?: 'courses' | 'profile' | 'chats' | 'materials',
    error?: boolean
  ) => (
    <Card 
      title={
        <Space>
          {title}
          {retrySectionName && error && (
            <Button 
              icon={<ReloadOutlined />} 
              size="small"
              onClick={() => retrySection(retrySectionName)}
              loading={loading}
            >
              Retry
            </Button>
          )}
        </Space>
      }
    >
      {loading ? <Skeleton active /> : content}
    </Card>
  );

  return (
    <div style={{ padding: '24px' }}>
      {error && (
        <Alert
          message="Error"
          description={error}
          type="error"
          showIcon
          style={{ marginBottom: '24px' }}
          action={
            <a onClick={fetchData}>Retry</a>
          }
        />
      )}

      {/* Welcome Card */}
      <Card
        style={{
          marginBottom: '24px',
          background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)',
          borderRadius: '12px',
        }}
        bodyStyle={{ padding: '24px' }}
      >
        <Row align="middle" gutter={[24, 0]}>
          <Col>
            <Avatar size={64} icon={<UserOutlined />} />
          </Col>
          <Col>
            {loading ? (
              <Skeleton active paragraph={false} />
            ) : (
              <>
                <Title level={3} style={{ color: 'white', margin: 0 }}>
                  Welcome, {profile?.firstName || user?.firstName || 'Student'}!
                </Title>
                <Text style={{ color: 'rgba(255, 255, 255, 0.85)' }}>
                  Here's an overview of your learning progress
                </Text>
              </>
            )}
          </Col>
        </Row>
      </Card>

      <Row gutter={[24, 24]}>
        {/* Statistics Cards */}
        {renderStatisticCard('Enrolled Courses', courses.length, <BookOutlined />)}
        {renderStatisticCard(
          'Learning Progress',
          Math.round((getTotalMaterials() / Math.max(1, getTotalExpectedMaterials())) * 100) + '%',
          <TeamOutlined />
        )}
        {renderStatisticCard('Course Materials', getTotalMaterials(), <FileOutlined />)}
        {renderStatisticCard('Chat Interactions', getTotalChatMessages(), <MessageOutlined />)}

        {/* Recent Courses */}
        <Col xs={24} md={16}>
          {renderCard(
            "Recent Courses",
            courses.length > 0 ? (
              <List
                dataSource={courses}
                renderItem={(course) => (
                  <List.Item
                    key={course.id}
                    actions={[
                      <a onClick={() => navigate(`${PATH_STUDENT.course_details}/${course.id}`)}>
                        View Course
                      </a>,
                    ]}
                  >
                    <List.Item.Meta
                      avatar={<BookOutlined style={{ fontSize: '24px', color: '#1890ff' }} />}
                      title={
                        <a onClick={() => navigate(`${PATH_STUDENT.course_details}/${course.id}`)}>
                          {course.name}
                        </a>
                      }
                      description={
                        <Space direction="vertical" size={4}>                          <Text type="secondary">Module Code: {course.moduleCode}</Text>
                          <Text type="secondary">
                            Lecturer: {course.lecturer?.firstName} {course.lecturer?.lastName}
                          </Text>
                          <Space direction="horizontal" size={4}>
                            <FileOutlined style={{ color: '#1890ff' }} />
                            <Text type="secondary">{course.pdfPaths?.length || 0} materials</Text>
                          </Space>
                        </Space>
                      }
                    />
                  </List.Item>
                )}
              />
            ) : (
              <Empty description="No courses enrolled yet" />
            ),
            'courses',
            !courses.length && !loading
          )}
        </Col>

        {/* Recent Activity */}
        <Col xs={24} md={8}>
          {renderCard(
            "Recent Activity",
            <List
              size="small"
              dataSource={getLatestActivities()}
              renderItem={(activity) => (
                <List.Item
                  key={activity.id}
                  actions={[
                    <a onClick={() => navigate(`${PATH_STUDENT.course_details}/${activity.courseId}`)}>
                      View
                    </a>
                  ]}
                >
                  <List.Item.Meta
                    avatar={
                      <Avatar
                        icon={<MessageOutlined />}
                        style={{ backgroundColor: '#1890ff' }}
                      />
                    }
                    title={
                      <Space>
                        <Text strong>{activity.courseName}</Text>
                        <Tag color="blue">Q&A</Tag>
                      </Space>
                    }
                    description={
                      <>
                        <Text
                          type="secondary"
                          style={{ 
                            display: 'block',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            maxWidth: '100%'
                          }}
                        >
                          {activity.user_message}
                        </Text>
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                          {new Date(activity.timestamp).toLocaleString()}
                        </Text>
                      </>
                    }
                  />
                </List.Item>
              )}
              locale={{
                emptyText: loading ? 'Loading chat history...' : 'No recent activity'
              }}
            />,
            'chats',
            !chatHistory.length && !loading
          )}

          {renderCard(
            "Course Materials",
            <List
              size="small"
              dataSource={courses}
              renderItem={(course) => (                <List.Item>
                  <List.Item.Meta
                    avatar={<FileOutlined style={{ color: '#1890ff' }} />}
                    title={course.name}
                    description={
                      <Space>
                        <Tag color={course.pdfPaths?.length ? 'blue' : 'default'}>
                          {course.pdfPaths?.length || 0} files
                        </Tag>
                        {course.pdfPaths?.length ? null : (
                          <Text type="secondary">No materials yet</Text>
                        )}
                      </Space>
                    }
                  />
                </List.Item>
              )}
              locale={{
                emptyText: 'No course materials available'
              }}
            />,
            'materials',
            Object.keys(courseMaterials).length === 0 && !loading
          )}
        </Col>
      </Row>
    </div>
  );
};
