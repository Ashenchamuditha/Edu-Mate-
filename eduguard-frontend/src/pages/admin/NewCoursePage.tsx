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

import { saveCourseInformation } from '../../api/services/course';
import { CourseRequestForm, CourseRequest, LecturerResponse, StudentGroupResponse } from '../../api/types';
import { getLecturers } from '../../api/services/lms';
import { getGroups } from '../../api/services/group';

const { Option } = Select;

export const NewCoursePage = () => {
  const [form] = Form.useForm();
  const [lecturers, setLecturers] = useState<LecturerResponse[]>([]);
  const [studentGroups, setStudentGroups] = useState<StudentGroupResponse[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    fetchLecturers();
    fetchStudentGroups();
  }, []);

  const fetchLecturers = async () => {
    try {
      setLoading(true);
      const response = await getLecturers();
      setLecturers(response.data || []);
    } catch (error) {
      console.error('Failed to load lecturers:', error);
      message.error('Unable to load lecturers');
    } finally {
      setLoading(false);
    }
  };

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
      const courseRequest: CourseRequest = {
        moduleCode: values.moduleCode,
        name: values.name,
        studentGroupId: values.studentGroupId || null,
        lecturerId: values.lecturerId,
      };

      const response = await saveCourseInformation(courseRequest);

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
              label="Student Group (Optional)"
              name="studentGroupId"
            >
              <Select placeholder="Select a student group (optional)" allowClear>
                {studentGroups.map((group) => (
                  <Option key={group.id} value={group.id}>
                    {group.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label="Lecturer"
              name="lecturerId"
              rules={[{ required: true, message: 'Please select a lecturer' }]}
            >
              <Select placeholder="Select a lecturer">
                {lecturers.map((lecturer) => (
                  <Option key={lecturer.id} value={lecturer.id}>
                    {lecturer.firstName} {lecturer.lastName} ({lecturer.email})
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
