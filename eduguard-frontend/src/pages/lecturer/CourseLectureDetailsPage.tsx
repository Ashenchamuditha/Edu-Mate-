import {
  Avatar,
  Button,
  Card,
  Col,
  Descriptions,
  Divider,
  Flex,
  List,
  message,
  Select,
  SelectProps,
  Space,
  Spin,
  Tabs,
  Upload,
  Modal,
  Collapse,
  Tag,
  Popconfirm,
} from 'antd';
import ReactMarkdown from 'react-markdown';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  HomeOutlined,
  BankOutlined,
  UserOutlined,
  FilePdfTwoTone,
  FilePdfFilled,
  InboxOutlined,
  BulbOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import { PageHeader } from '../../components';
import {
  ChatMessage,
  CourseDetailsResponse,
  GroupedChats,
  StudentsGroupResponse,
} from '../../api/types';
import { debounce, get, set, groupBy } from 'lodash';
import { getStudents } from '../../api/services/students';
import {
  addStudentToGroup,
  getCourseChatHistory,
  getCourseDetails,
  getEnrolledStudents,
  removeStudentFromGroup,
  uploadCourseFiles,
  getSubjectProcessingStatus,
  processSubject,
  deleteCourse,
} from '../../api/services/Lecturer';
import { baseURL } from '../../api/data';
import { PATH_LECTURER } from '../../constants/routes';

const { TabPane } = Tabs;

interface RemoveStudentData {
  email: string;
  name: string;
}

const extractThinkingAndResponse = (botResponse: string) => {
  const thinkMatch = botResponse.match(/<think>(.*?)<\/think>/s);
  const thinking = thinkMatch ? thinkMatch[1].trim() : '';
  const response = botResponse.replace(/<think>.*?<\/think>/s, '').trim();
  return { thinking, response };
};

export const CourseLectureDetailsPage = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const [courseData, setCourseData] = useState<CourseDetailsResponse | null>(
    null
  );
  const [enrolledStudents, setEnrolledStudents] = useState<
    StudentsGroupResponse[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [addStudentModalVisible, setAddStudentModalVisible] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [groupedChats, setGroupedChats] = useState<GroupedChats>({});
  const [fileList, setFileList] = useState<any[]>([]);
  const [removeStudentModalVisible, setRemoveStudentModalVisible] =
    useState(false);
  const [removeStudentData, setRemoveStudentData] =
    useState<RemoveStudentData | null>(null);
  const [value, setValue] = useState<any[]>([]);
  const [processingStatus, setProcessingStatus] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchCourseData();
    fetchChatHistory();
    fetchProcessingStatus();
  }, [courseId]);

  interface DebounceSelectProps<ValueType = any>
    extends Omit<SelectProps<ValueType | ValueType[]>, 'options' | 'children'> {
    fetchOptions: (search: string) => Promise<ValueType[]>;
    debounceTimeout?: number;
  }

  function DebounceSelect<
    ValueType extends {
      key?: string;
      label: React.ReactNode;
      value: string | number;
      avatar?: string;
    } = any,
  >({
    fetchOptions,
    debounceTimeout = 300,
    ...props
  }: DebounceSelectProps<ValueType>) {
    const [fetching, setFetching] = useState(false);
    const [options, setOptions] = useState<ValueType[]>([]);
    const fetchRef = useRef(0);

    const debounceFetcher = useMemo(() => {
      const loadOptions = (value: string) => {
        fetchRef.current += 1;
        const fetchId = fetchRef.current;
        setOptions([]);
        setFetching(true);

        fetchOptions(value).then((newOptions) => {
          if (fetchId !== fetchRef.current) {
            // for fetch callback order
            return;
          }

          setOptions(newOptions);
          setFetching(false);
        });
      };

      return debounce(loadOptions, debounceTimeout);
    }, [fetchOptions, debounceTimeout]);

    return (
      <Select
        labelInValue
        filterOption={false}
        onSearch={debounceFetcher}
        notFoundContent={fetching ? <Spin size="small" /> : 'No results found'}
        {...props}
        options={options}
        optionRender={(option) => (
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {option.data.avatar && (
              <Avatar src={option.data.avatar} style={{ marginRight: 8 }} />
            )}
            {option.label}
          </div>
        )}
      />
    );
  }

  // Usage of DebounceSelect
  interface UserValue {
    label: string;
    value: string;
    avatar?: string;
  }

  async function fetchUserList(username: string): Promise<UserValue[]> {
    console.log('fetching user', username);
    return getStudents()
      .then((res) => res.data)
      .then((res) => {
        const results = Array.isArray(res) ? res : [];
        return results.map((user) => ({
          label: user.firstName + ' ' + user.lastName + ' (' + user.email + ')',
          value: user.email,
          avatar: user.avatar,
        }));
      });
  }

  const fetchCourseData = async () => {
    try {
      setLoading(true);
      const response = await getCourseDetails(Number(courseId));
      setCourseData(response.data);
    } catch (error) {
      console.error('Failed to load course details:', error);
      message.error('Unable to fetch course information.');
    } finally {
      setLoading(false);
    }
  };

  const fetchChatHistory = async () => {
    try {
      const response = await getCourseChatHistory(Number(courseId));
      if (response.status !== 200) {
        throw new Error('Failed to fetch chat history');
      }

      // Group chats by student_id
      const grouped = groupBy(response.data.chat_histories || [], 'student_id');
      setGroupedChats(grouped);
    } catch (error) {
      console.error('Failed to fetch chat history:', error);
      message.error('Unable to fetch chat history.');
    }
  };

  const fetchProcessingStatus = async () => {
    try {
      const response = await getSubjectProcessingStatus(Number(courseId));
      setProcessingStatus(response.data.status);
    } catch (error) {
      setProcessingStatus(null);
    }
  };

  const handleAddStudents = async (studentIds: string[]) => {
    try {
      setLoading(true);
      const response = await addStudentToGroup(
        courseData.studentGroup.id,
        courseData.name,
        studentIds
      );
      if (response.status !== 200) {
        throw new Error('Failed to add students');
      }
      message.success('Students added successfully');
      // Refetch both course data and enrolled students
      await Promise.all([fetchCourseData()]);
    } catch (error) {
      console.error('Failed to add students:', error);
      message.error('Unable to add students.');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveStudent = async (studentId: string) => {
    try {
      setLoading(true);
      if (!studentId) {
        message.error('No student selected');
        return;
      }
      // Call the API to remove the student
      const response = await removeStudentFromGroup(
        courseData.studentGroup.id,
        courseData.name,
        [studentId]
      );
      if (response.status !== 200) {
        throw new Error('Failed to remove student');
      }
      message.success('Student removed successfully');
      // Refetch both course data and enrolled students
      await Promise.all([fetchCourseData()]);
    } catch (error) {
      console.error('Failed to remove student:', error);
      message.error('Unable to remove student.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async () => {
    if (fileList.length === 0) {
      message.warning('Please select files first');
      return;
    }
    setUploadLoading(true);
    try {
      // Prepare files array for API
      const files = fileList.map((fileItem) => fileItem.originFileObj);
      await uploadCourseFiles(Number(courseId), files);
      message.success('Files uploaded successfully');
      await fetchCourseData(); // Refresh the course data to show new files
      await fetchProcessingStatus(); // Refresh the processing status after upload
    } catch (error) {
      console.error('Error uploading files:', error);
      message.error('File upload failed');
    } finally {
      setUploadLoading(false);
      setUploadModalVisible(false);
      setFileList([]);
    }
  };

  const handleProcessKnowledgeBase = async () => {
    setProcessing(true);
    try {
      await processSubject(Number(courseId));
      message.success('Knowledge base processed successfully!');
      await fetchProcessingStatus();
    } catch (error) {
      message.error('Failed to process knowledge base.');
    } finally {
      setProcessing(false);
    }
  };

  const handleDeleteCourse = async () => {
    try {
      setLoading(true);
      await deleteCourse(Number(courseId));
      message.success('Course deleted successfully');
      // Navigate back to courses page
      navigate(PATH_LECTURER.courses);
    } catch (error) {
      console.error('Failed to delete course:', error);
      message.error('Unable to delete course.');
    } finally {
      setLoading(false);
    }
  };

  // Helper to render status tag
  const renderProcessingStatusTag = () => {
    if (processing) {
      return <Tag color="blue">Processing...</Tag>;
    }
    if (!processingStatus) return null;
    if (processingStatus === 'pending_processing') {
      return <Tag color="orange">Pending Processing</Tag>;
    }
    if (processingStatus === 'processed') {
      return <Tag color="green">Processed</Tag>;
    }
    return <Tag color="default">Unknown</Tag>;
  };

  return (
    <div>
      <Helmet>
        <title>Course Details | EduGuard</title>
      </Helmet>
      <PageHeader
        title="Course Details"
        breadcrumbs={[
          {
            title: (
              <>
                <HomeOutlined />
                <span>Home</span>
              </>
            ),
            path: '/',
          },
          {
            title: (
              <Link to="/courses">
                <BankOutlined />
                <span>Courses</span>
              </Link>
            ),
          },
          {
            title: `Module: ${courseData?.moduleCode || courseId}`,
          },
        ]}
      />
      <Col span={24}>
        <style>
          {`
            .markdown-content {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            }
            .markdown-content p {
              margin: 8px 0;
            }
            .markdown-content code {
              background-color: rgba(0, 0, 0, 0.05);
              padding: 2px 4px;
              border-radius: 3px;
              font-family: monospace;
            }
            .markdown-content pre {
              background-color: rgba(0, 0, 0, 0.05);
              padding: 12px;
              border-radius: 4px;
              overflow-x: auto;
            }
            .markdown-content ul, .markdown-content ol {
              padding-left: 20px;
              margin: 8px 0;
            }
            .markdown-content blockquote {
              margin: 8px 0;
              padding-left: 12px;
              border-left: 4px solid #ddd;
              color: #666;
            }
            .bot-thinking {
              background-color: #fff7e6;
              border-left: 4px solid #ffd591;
              padding: 8px 12px;
              margin-bottom: 8px;
              border-radius: 0 4px 4px 0;
              font-size: 0.9em;
              color: #873800;
            }
            .bot-thinking-header {
              color: #d46b08;
              font-weight: 600;
              margin-bottom: 4px;
              display: flex;
              align-items: center;
              gap: 6px;
            }
          `}
        </style>
        <Spin spinning={loading}>
          {' '}
          <Card
            style={{ marginBottom: 24 }}
            extra={
              <Popconfirm
                title="Delete Course"
                description="Are you sure you want to delete this course? This action cannot be undone."
                onConfirm={handleDeleteCourse}
                okText="Yes"
                cancelText="No"
                okButtonProps={{ danger: true }}
              >
                <Button danger icon={<DeleteOutlined />}>
                  Delete Course
                </Button>
              </Popconfirm>
            }
          >
            {courseData && (
              <Descriptions column={1} bordered>
                <Descriptions.Item label="Module Code">
                  {courseData.moduleCode}
                </Descriptions.Item>
                <Descriptions.Item label="Module Name">
                  {courseData.name}
                </Descriptions.Item>
                <Descriptions.Item label="Student Group">
                  <Flex justify="space-between">
                    {courseData.studentGroup?.name || 'None'}
                    <Button
                      type="primary"
                      style={{ marginLeft: 8 }}
                      onClick={() => {
                        setAddStudentModalVisible(true);
                      }}
                    >
                      Add Student
                    </Button>
                  </Flex>
                </Descriptions.Item>
                <Descriptions.Item label="Lecturer">
                  {courseData.lecturer?.firstName +
                    ' ' +
                    courseData.lecturer.lastName || 'Not assigned'}
                </Descriptions.Item>
                <Descriptions.Item label="Knowledge Base Status">
                  <Space>
                    {renderProcessingStatusTag()}
                    <Button
                      type="primary"
                      loading={processing}
                      disabled={processingStatus === 'processed' || processing}
                      onClick={handleProcessKnowledgeBase}
                      style={{ marginLeft: 8 }}
                    >
                      {processing ? 'Processing...' : 'Process Knowledge Base'}
                    </Button>
                  </Space>
                </Descriptions.Item>
              </Descriptions>
            )}
          </Card>
          <Tabs
            defaultActiveKey="1"
            destroyInactiveTabPane
            style={{ backgroundColor: 'white', padding: 24, borderRadius: 8 }}
          >
            <TabPane tab="Knowledge Base" key="1">
              {/* add a upload file button */}{' '}
              <Space style={{ marginBottom: 16 }}>
                <Button
                  type="primary"
                  icon={<FilePdfTwoTone />}
                  onClick={() => setUploadModalVisible(true)}
                >
                  Upload File
                </Button>
              </Space>
              <List
                bordered
                dataSource={courseData?.pdfPaths || []}
                renderItem={(file) => (
                  <List.Item>
                    <Space>
                      <Avatar icon={<FilePdfFilled />} />
                      <a
                        href={
                          baseURL +
                          '/rag/files/' +
                          (file.startsWith('uploads/')
                            ? file.replace('uploads/', '')
                            : file.startsWith('uploads\\')
                              ? file.replace('uploads\\', '')
                              : file)
                        }
                        download
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {file.split(/[/\\]/).pop()}
                      </a>
                    </Space>
                  </List.Item>
                )}
              />
            </TabPane>

            <TabPane tab="Enrolled Students" key="2">
              <List
                bordered
                dataSource={courseData?.studentGroup?.students || []}
                renderItem={(student) => (
                  <List.Item>
                    <Space>
                      <Avatar icon={<UserOutlined />} />
                      <span>
                        {student.firstName} {student.lastName} ({student.email})
                      </span>
                    </Space>

                    <Button
                      danger
                      onClick={() => {
                        setRemoveStudentModalVisible(true);
                        setRemoveStudentData({
                          email: student.email,
                          name: student.email.split('@')[0], // Using email username as name
                        });
                      }}
                    >
                      Remove
                    </Button>
                  </List.Item>
                )}
              />
            </TabPane>

            <TabPane tab="Chat History" key="3">
              <div style={{ padding: '20px' }}>
                <Collapse>
                  {Object.entries(groupedChats).map(([studentId, messages]) => (
                    <Collapse.Panel
                      key={studentId}
                      header={
                        <Space>
                          <Avatar icon={<UserOutlined />} />
                          <span>
                            {messages[0]?.name} ({messages[0]?.email})
                          </span>
                          <span style={{ color: '#8c8c8c', fontSize: '0.9em' }}>
                            ({messages.length} messages)
                          </span>
                        </Space>
                      }
                    >
                      {messages.map((chat) => (
                        <div key={chat.id} style={{ marginBottom: '15px' }}>
                          <div
                            style={{
                              backgroundColor: '#f5f5f5',
                              padding: '10px',
                              borderRadius: '5px',
                              marginBottom: '5px',
                            }}
                          >
                            <strong>User:</strong> {chat.name} ({chat.email})
                            <br />
                            {chat.user_message}
                          </div>
                          <div
                            style={{
                              backgroundColor: '#e6f7ff',
                              padding: '10px',
                              borderRadius: '5px',
                              marginLeft: '20px',
                            }}
                          >
                            <strong>Bot:</strong>
                            <div
                              className="markdown-content"
                              style={{ marginTop: '5px' }}
                            >
                              {(() => {
                                const { thinking, response } =
                                  extractThinkingAndResponse(chat.bot_response);
                                return (
                                  <>
                                    {thinking && (
                                      <div className="bot-thinking">
                                        <div className="bot-thinking-header">
                                          <BulbOutlined /> Reasoning
                                        </div>
                                        <ReactMarkdown>
                                          {thinking}
                                        </ReactMarkdown>
                                      </div>
                                    )}
                                    <ReactMarkdown>{response}</ReactMarkdown>
                                  </>
                                );
                              })()}
                            </div>
                          </div>
                          <div
                            style={{
                              fontSize: '12px',
                              color: '#888',
                              marginTop: '5px',
                            }}
                          >
                            {new Date(chat.timestamp).toLocaleString()}
                          </div>
                        </div>
                      ))}
                    </Collapse.Panel>
                  ))}
                </Collapse>
              </div>
            </TabPane>
          </Tabs>
        </Spin>
      </Col>
      <Modal
        visible={addStudentModalVisible}
        onCancel={() => setAddStudentModalVisible(false)}
        footer={null}
      >
        <h2>Add Student</h2>
        <Divider />
        {/* add a auto search */}
        <DebounceSelect
          mode="multiple"
          value={value}
          placeholder="Select users"
          fetchOptions={fetchUserList}
          style={{ width: '100%' }}
          onChange={(newValue) => {
            if (Array.isArray(newValue)) {
              setValue(newValue);
            }
          }}
        />

        <Space style={{ marginTop: 16 }} align="end">
          <Button
            type="primary"
            onClick={() => {
              setAddStudentModalVisible(false);
              message.success('Students added successfully');
              handleAddStudents(value.map((user) => user.value));
              setValue([]);
            }}
          >
            Add
          </Button>
          <Button
            onClick={() => {
              setAddStudentModalVisible(false);
              setValue([]);
            }}
          >
            Cancel
          </Button>
        </Space>
      </Modal>
      <Modal
        visible={removeStudentModalVisible}
        onCancel={() => setRemoveStudentModalVisible(false)}
        footer={null}
      >
        <h2>Remove Student</h2>
        <Divider />
        <p>Are you sure you want to remove this student?</p>
        <Space style={{ marginTop: 16 }} align="end">
          <Button
            type="primary"
            onClick={() => {
              setRemoveStudentModalVisible(false);
              message.success('Student removed successfully');
              handleRemoveStudent(removeStudentData?.email!);
            }}
          >
            Remove
          </Button>
          <Button
            onClick={() => {
              setRemoveStudentModalVisible(false);
            }}
          >
            Cancel
          </Button>
        </Space>
      </Modal>{' '}
      {/* File Upload Modal */}{' '}
      <Modal
        title="Upload Course Files"
        visible={uploadModalVisible}
        onCancel={() => {
          setUploadModalVisible(false);
          setFileList([]);
        }}
        footer={[
          <Button
            key="cancel"
            onClick={() => {
              setUploadModalVisible(false);
              setFileList([]);
            }}
          >
            Cancel
          </Button>,
          <Button
            key="upload"
            type="primary"
            loading={uploadLoading}
            onClick={handleUpload}
          >
            Upload {fileList.length ? `(${fileList.length} files)` : ''}
          </Button>,
        ]}
      >
        <Upload.Dragger
          name="file"
          multiple={true}
          accept=".pdf,.doc,.docx,.ppt,.pptx"
          fileList={fileList}
          beforeUpload={(file) => {
            setFileList((prev) => [
              ...prev,
              {
                uid: `${prev.length}`,
                name: file.name,
                status: 'ready',
                originFileObj: file,
              },
            ]);
            return false;
          }}
          onRemove={(file) => {
            setFileList((prev) => prev.filter((item) => item.uid !== file.uid));
            return true;
          }}
        >
          <p className="ant-upload-drag-icon">
            <InboxOutlined />
          </p>
          <p className="ant-upload-text">
            Click or drag files to this area to select
          </p>
          <p className="ant-upload-hint">
            Support for PDF, Word, and PowerPoint files. You can select multiple
            files.
          </p>
        </Upload.Dragger>
      </Modal>
    </div>
  );
};
