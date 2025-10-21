import {
  PageHeader,
  Card
} from '../../components';

import {
  BankOutlined,
  HomeOutlined
} from '@ant-design/icons';

import { Helmet } from 'react-helmet-async';
import {
  Form,
  Input,
  Button,
  Select,
  Divider,
  message,
  Spin,
} from 'antd';
import { useEffect, useState } from 'react';

import { saveMyCourseInformation } from '../../api/services/course';
import { CourseRequestForm, CourseRequest, StudentGroupResponse } from '../../api/types';

import { getGroups } from '../../api/services/group';
import { getLoggedInUser } from '../../utils/authUtils';

const { Option } = Select;

export const MyNewCoursePage = () => {
  const [form] = Form.useForm();
  const [studentGroups, setStudentGroups] = useState<StudentGroupResponse[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    fetchStudentGroups();
  }, []);



  const fetchStudentGroups = async () => {
    try {
      const response = await getGroups();
      setStudentGroups(response.data || []);
    } catch (error) {
      console.error('Failed to load student groups:', error);
      message.error('Unable to load student groups');
    }
  };
  
  const onFinishCourseInformation = async (values: CourseRequestForm) => {
    try {
      const userId = getLoggedInUser();

      const courseRequest: CourseRequest = {
        moduleCode: values.moduleCode,
        name: values.name,
        studentGroupId: values.studentGroupId || null,
        lecturerId: userId?.id,
      };
      
      console.log('Request:', courseRequest);
      const response = await saveMyCourseInformation(courseRequest);
      console.log('Response:', response);
      

      if (response.data.success) {
        message.success('Course information saved successfully');
        form.resetFields();
      } else {
        message.error(response.data.message || 'Failed to save course information');
      }
    } catch (error) {
      console.error('Error:', error);
      message.error('An error occurred while saving course information');
    }
  };

  return (
    <div>
      <Helmet>
        <title>Create Course | EduMate</title>
      </Helmet>

      <PageHeader
        title="New Course"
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
                <span>Courses</span>
              </>
            ),
          },
        ]}
      />

      <Card>
        <Divider orientation="left">Course Details</Divider>
        <Spin spinning={loading}>
          <Form
            form={form}
            layout="vertical"
            onFinish={onFinishCourseInformation}
            autoComplete="off"
          >
            <Form.Item
              label="Module Code"
              name="moduleCode"
              rules={[{ required: true, message: 'Please enter module code' }]}
            >
              <Input placeholder="e.g. CS101" />
            </Form.Item>

            <Form.Item
              label="Module Name"
              name="name"
              rules={[{ required: true, message: 'Please enter module name' }]}
            >
              <Input placeholder="e.g. Introduction to Programming" />
            </Form.Item>

            <Form.Item
              label="Student Group"
              name="studentGroupId"
              required
              rules={[{ required: false, message: 'Please select a student group' }]}
            >
              <Select placeholder="Select a student group (optional)" allowClear>
                {studentGroups.map((group) => (
                  <Option key={group.id} value={group.id}>
                    {group.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>



            <Form.Item>
              <Button type="primary" htmlType="submit" block>
                Save Course
              </Button>
            </Form.Item>
          </Form>
        </Spin>
      </Card>
    </div>
  );
};
