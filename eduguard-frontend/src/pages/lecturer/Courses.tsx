import { PageHeader } from '../../components';
import {
  BankOutlined,
  HomeOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import { Button, Card, Col, message, Space, Table, Tag } from 'antd';
import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { getMyCourses } from '../../api/services/lms';
import { PATH_ADMIN,PATH_COURSE, PATH_LECTURER } from '../../constants/routes';
import { CourseModuleResponse } from '../../api/types';

export const Courses = () => {
  const [coursesData, setCourses] = useState<CourseModuleResponse[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await getMyCourses();
      setCourses(response.data || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
      message.error('Unable to load courses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const columns = [
    {
      title: 'Module Code',
      dataIndex: 'moduleCode',
      key: 'moduleCode',
    },
    {
      title: 'Module Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Student Group',
      key: 'studentGroup',
      render: (record: CourseModuleResponse) => (
        record.studentGroup ? (
          <Tag color="blue">{record.studentGroup.name}</Tag>
        ) : (
          <Tag color="red">No Group</Tag>
        )
      ),
    },
   {
  title: 'Action',
  key: 'action',
  render: (record: CourseModuleResponse) => (
    <Link to={PATH_COURSE.details.replace(':courseId', record.id.toString())}>
      <Button type="link">View</Button>
    </Link>
  ),
}

    // {
    //   title: 'Lecturer',
    //   key: 'lecturer',
    //   render: (record: CourseModuleResponse) => (
    //     record?.lecturer
    //       ? `${record.lecturer.firstName} ${record.lecturer.lastName} (${record.lecturer.email})`
    //       : 'N/A'
    //   ),
    // },
  ];

  return (
    <div>
      <Helmet>
        <title>Courses | EduMate</title>
      </Helmet>

      <PageHeader
        title="Courses"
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

      <Col span={24}>
        <Card
          extra={
            <Space>
              <Link to={PATH_LECTURER.new_courses}>
                <Button type="primary" icon={<PlusOutlined />}>
                  New Course
                </Button>
              </Link>
            </Space>
          }
        >
          <Table
            rowKey="id"
            dataSource={coursesData}
            columns={columns}
            loading={loading}
            pagination={{ pageSize: 10 }}
          />
        </Card>
      </Col>
    </div>
  );
};
