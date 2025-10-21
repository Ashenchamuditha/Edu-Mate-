import { StudentTable, PageHeader } from '../../components';
import { BankOutlined, HomeOutlined, PlusOutlined } from '@ant-design/icons';
import {
  Button,
  Card,
  Col,
  Space,
  Modal,
  Form,
  Input,
  FormInstance,
  message,
  Avatar,
  Divider,
  Select,
  SelectProps,
  Spin,
} from 'antd';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import {
  addStudentToGroup,
  getEnrolledStudents,
} from '../../api/services/Lecturer';
import { debounce, set } from 'lodash';
import { getStudents } from '../../api/services/students';

export const GroupDetails = () => {
  const [courseTabsKey, setCourseTabKey] = useState<string>('all');
  const [addStudentModalVisible, setAddStudentModalVisible] = useState(false);
  const [value, setValue] = useState<UserValue[]>([]);
  const location = useLocation();
  const { studentsData } = location.state || {};
  const { group } = location.state || {};
  const [loading, setLoading] = useState(false);
  const [ students, setStudents] = useState<any[]>([]);

  interface DebounceSelectProps<ValueType = any>
    extends Omit<SelectProps<ValueType | ValueType[]>, 'options' | 'children'> {
    fetchOptions: (search: string) => Promise<ValueType[]>;
    debounceTimeout?: number;
  }
  console.log('group', group);
  console.log('students', students);

  const fetchEnrolledStudents = async () => {
    try {
      setLoading(true);
      const response = await getEnrolledStudents(group.id);
      if (response.data) {
        setStudents(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch enrolled students:', error);
      message.error('Unable to fetch enrolled students.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (group?.id) {
      fetchEnrolledStudents();
    } else {
      setStudents(studentsData || []);
    }
  }, [group?.id, studentsData]);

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

  const onTabChange = (key: string) => {
    setCourseTabKey(key);
  };

  const handleAddStudents = async (studentIds: string[]) => {
    try {
      setLoading(true);
      const response = await addStudentToGroup(
        group.id,
        group.name,
        studentIds
      );
      if (response.status !== 200) {
        throw new Error('Failed to add students');
      }
      
      // Fetch the updated list of students
      await fetchEnrolledStudents();
      message.success('Students added successfully');
      setAddStudentModalVisible(false);
      setValue([]); // Clear the selection
    } catch (error) {
      console.error('Failed to add students:', error);
      message.error('Unable to add students.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Helmet>
        <title>EduMate</title>
      </Helmet>
      <PageHeader
        title="Groups"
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
              <>
                <BankOutlined />
                <span>Group</span>
              </>
            ),
          },
          {
            title: (
              <>
                <BankOutlined />
                <span>{group.name}</span>
              </>
            ),
          },
        ]}
      />
      <Col span={24}>
        <Spin spinning={loading}>
          <Card
            extra={
              <Space>
                <Button
                  icon={<PlusOutlined />}
                  onClick={() => setAddStudentModalVisible(true)}
                >
                  New Student
                </Button>
              </Space>
            }
            activeTabKey={courseTabsKey}
            onTabChange={onTabChange}            style={{ backgroundColor: '#fff' }}
          >
            <StudentTable 
              students={students} 
              groupId={group.id}
              onStudentsUpdated={fetchEnrolledStudents}
            />
          </Card>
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

        <Space style={{ marginTop: 16 }} align="end">          <Button
            type="primary"
            onClick={() => handleAddStudents(value.map((user) => user.value))}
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
    </div>
  );
};
