import {
  Avatar,
  Button,
  Card,
  Col,
  Input,
  Row,
  Space,
  Spin,
  Tabs,
  Typography,
  message,
  List,
  Modal,
} from 'antd';
import {
  SendOutlined,
  UserOutlined,
  HomeOutlined,
  BankOutlined,
  FilePdfTwoTone,
  FileOutlined,
  DownloadOutlined,
  AudioOutlined,
} from '@ant-design/icons';
import SpeechRecognition, {
  useSpeechRecognition,
} from 'react-speech-recognition';
import ReactMarkdown from 'react-markdown';
import { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { PageHeader } from '../../components';
import { CourseDetailsResponse, ChatMessage } from '../../api/types';
import { getCourseDetails } from '../../api/services/Lecturer';
import {
  sendChatMessage,
  ChatSendRequest,
  ChatRecieveResponse,
  getStudentChatHistory,
} from '../../api/services/AIAssistant';
import { getLoggedInUser } from '../../utils/authUtils';
import { baseURL } from '../../api/data';

const { TabPane } = Tabs;
const { Title } = Typography;

export const StudentCourseDetailsPage = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const [courseData, setCourseData] = useState<CourseDetailsResponse | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('materials');
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const { transcript, listening } = useSpeechRecognition();
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    if (transcript) {
      setNewMessage(transcript);
    }
  }, [transcript]);

  const handleVoiceInput = async () => {
    try {
      if (!listening) {
        setIsListening(true);
        await SpeechRecognition.startListening();
      } else {
        setIsListening(false);
        SpeechRecognition.stopListening();
      }
    } catch (error) {
      console.error('Speech recognition error:', error);
      message.error('Speech recognition is not supported in your browser');
    }
  };

  useEffect(() => {
    fetchCourseData();
  }, [courseId]);

  // Load chat history when component mounts if chat tab is active
  useEffect(() => {
    if (activeTab === 'chat') {
      fetchChatHistory();
    }
  }, [activeTab]);

  const fetchCourseData = async () => {
    try {
      setLoading(true);
      const response = await getCourseDetails(Number(courseId));
      setCourseData(response.data);
    } catch (error) {
      console.error('Failed to load course details:', error);
      message.error('Failed to load course details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchChatHistory = async () => {
    try {
      setLoading(true);
      const response = await getStudentChatHistory(
        Number(getLoggedInUser().id),
        Number(courseId)
      );
      setChatHistory(response.data.chat_histories);
    } catch (error) {
      console.error('Failed to load chat history:', error);
      message.error('Failed to load chat history. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || sendingMessage) return;
    try {
      setSendingMessage(true);
      const user = getLoggedInUser();
      const request: any = {
        message: newMessage,
        user_id: user?.id, // backend expects user_id
      };
      const response = await sendChatMessage(Number(courseId), request);
      // response.data is ChatRecieveResponse
      const data = response.data as any;
      const timestamp = new Date().toISOString();
      const cleanedResponse = data.response;
      const newChat: ChatMessage = {
        id: data.chat_id,
        student_id: user?.id,
        user_message: newMessage,
        bot_response: cleanedResponse,
        timestamp,
        name: user?.firstName ? `${user.firstName} ${user.lastName}` : '',
        email: user?.email || '',
      };
      setChatHistory((prev) => [...prev, newChat]);
      setNewMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
      message.error('Failed to send message. Please try again.');
    } finally {
      setSendingMessage(false);
    }
  };

  // Function to check if a file is PDF
  const isPDF = (filePath: string) => {
    return filePath.toLowerCase().endsWith('.pdf');
  };

  //fuction to remove "uploads/" from the file path
  const removeUploadsPath = (filePath: string) => {
    if (filePath.startsWith('uploads/')) {
      return filePath.replace('uploads/', '');
    } else if (filePath.startsWith('uploads\\')) {
      return filePath.replace('uploads\\', '');
    }
  };
  // Function to handle file download
  const handleDownload = (filePath: string) => {
    const cleanPath = removeUploadsPath(filePath);
    const link = document.createElement('a');
    link.href = `${baseURL}/rag/files/${cleanPath}`;
    link.download = filePath.split('/').pop() || '';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Render materials tab content
  const MaterialsTabContent = () => (
    <List
      itemLayout="horizontal"
      dataSource={courseData?.pdfPaths || []}
      renderItem={(material: string) => (
        <List.Item
          actions={[
            <Button
              key="download"
              type="link"
              icon={<DownloadOutlined />}
              onClick={() => handleDownload(material)}
            >
              Download
            </Button>,
          ]}
        >
          <List.Item.Meta
            avatar={
              isPDF(material) ? (
                <FilePdfTwoTone style={{ fontSize: '24px' }} />
              ) : (
                <FileOutlined style={{ fontSize: '24px' }} />
              )
            }
            title={material.split(/[/\\]/).pop()}
            description={isPDF(material) ? 'PDF Document' : 'Document'}
          />
        </List.Item>
      )}
    />
  );

  if (loading || !courseData) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div>
      <Helmet>
        <title>{courseData?.name} - Course Details</title>
      </Helmet>
      <PageHeader
        title={courseData.name}
        breadcrumbs={[
          {
            title: (
              <>
                <HomeOutlined /> Home
              </>
            ),
          },
          {
            title: (
              <>
                <BankOutlined /> My Courses
              </>
            ),
          },
          { title: courseData.name },
        ]}
      />{' '}
      <div style={{ padding: '24px' }}>
        <Card style={{ marginBottom: '24px' }}>
          <Row gutter={[24, 24]}>
            <Col xs={24} md={8}>
              <Space
                direction="vertical"
                size="large"
                style={{ width: '100%' }}
              >
                <div>
                  <Typography.Text type="secondary">
                    Module Code
                  </Typography.Text>
                  <Typography.Title level={5} style={{ margin: '4px 0' }}>
                    {courseData?.moduleCode}
                  </Typography.Title>
                </div>
                <div>
                  <Typography.Text type="secondary">
                    Course Name
                  </Typography.Text>
                  <Typography.Title level={5} style={{ margin: '4px 0' }}>
                    {courseData?.name}
                  </Typography.Title>
                </div>
              </Space>
            </Col>
            <Col xs={24} md={8}>
              <Space
                direction="vertical"
                size="large"
                style={{ width: '100%' }}
              >
                <div>
                  <Typography.Text type="secondary">
                    Student Group
                  </Typography.Text>
                  <Typography.Title level={5} style={{ margin: '4px 0' }}>
                    {courseData?.studentGroup?.name}
                  </Typography.Title>
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'start',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  <Typography.Text type="secondary">Lecturer</Typography.Text>
                  <Space>
                    <Avatar icon={<UserOutlined />} />
                    <Typography.Title level={5} style={{ margin: '4px 0' }}>
                      {`${courseData?.lecturer?.firstName} ${courseData?.lecturer?.lastName}`}
                    </Typography.Title>
                  </Space>
                </div>
              </Space>
            </Col>
          </Row>
        </Card>

        <Tabs
          defaultActiveKey="materials"
          activeKey={activeTab}
          onChange={(key) => setActiveTab(key)}
          style={{ backgroundColor: 'white', padding: 24, borderRadius: 8 }}
        >
          <TabPane tab="Course Materials" key="materials">
            <Card>
              {courseData?.pdfPaths && courseData.pdfPaths.length > 0 ? (
                <MaterialsTabContent />
              ) : (
                <div style={{ textAlign: 'center', padding: '24px' }}>
                  No course materials available yet
                </div>
              )}
            </Card>
          </TabPane>
          <TabPane tab="Chat" key="chat">
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                height: '600px',
              }}
            >
              <div
                ref={chatContainerRef}
                style={{ flex: 1, overflowY: 'auto', marginBottom: '16px' }}
              >
                {chatHistory.map((chat, index) => (
                  <div key={index} style={{ marginBottom: '16px' }}>
                    {chat.user_message && (
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'flex-end',
                          marginBottom: '8px',
                        }}
                      >
                        <div
                          style={{
                            maxWidth: '70%',
                            backgroundColor: '#1890ff',
                            color: 'white',
                            padding: '12px 16px',
                            borderRadius: '12px 12px 0 12px',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                          }}
                        >
                          <Typography.Text style={{ color: 'white' }}>
                            {chat.user_message}
                          </Typography.Text>
                          <div
                            style={{
                              fontSize: '12px',
                              marginTop: '4px',
                              opacity: 0.8,
                            }}
                          >
                            {new Date(chat.timestamp).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    )}
                    {chat.bot_response && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          marginBottom: '8px',
                        }}
                      >
                        <Avatar
                          icon={<UserOutlined />}
                          style={{
                            backgroundColor: '#f56a00',
                            marginRight: '8px',
                            marginTop: '8px',
                          }}
                        />
                        <div
                          style={{
                            maxWidth: '70%',
                            backgroundColor: '#f5f5f5',
                            padding: '12px 16px',
                            borderRadius: '12px 12px 12px 0',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                          }}
                        >
                          <ReactMarkdown>{chat.bot_response}</ReactMarkdown>
                          <div
                            style={{
                              fontSize: '12px',
                              color: '#8c8c8c',
                              marginTop: '4px',
                            }}
                          >
                            {new Date(chat.timestamp).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div
                style={{
                  borderTop: '1px solid #f0f0f0',
                  padding: '16px 0',
                  backgroundColor: 'white',
                  display: 'flex',
                  gap: '8px',
                }}
              >
                <Input.TextArea
                  placeholder="Type your question here..."
                  autoSize={{ minRows: 1, maxRows: 4 }}
                  style={{ flex: 1 }}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  disabled={sendingMessage}
                />
                <Button
                  icon={<AudioOutlined />}
                  onClick={handleVoiceInput}
                  type={isListening ? 'primary' : 'default'}
                  style={{
                    transition: 'all 0.3s',
                    backgroundColor: isListening ? '#ff4d4f' : undefined,
                    borderColor: isListening ? '#ff4d4f' : undefined,
                  }}
                >
                  {isListening ? 'Stop' : 'Voice'}
                </Button>
                <Button
                  type="primary"
                  icon={<SendOutlined />}
                  onClick={handleSendMessage}
                  loading={sendingMessage}
                >
                  Send
                </Button>
              </div>
            </div>
          </TabPane>
        </Tabs>
      </div>
    </div>
  );
};
