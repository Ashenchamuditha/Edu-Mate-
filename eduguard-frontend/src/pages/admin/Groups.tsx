import { GroupTable, PageHeader } from '../../components';
import { BankOutlined, HomeOutlined, PlusOutlined } from '@ant-design/icons';
import {
  Button,
  Card,
  Col,
  Space,
  Modal,
  Form,
  Input,
  Upload,
  message,
  FormInstance,
} from 'antd';
import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { UploadOutlined } from '@ant-design/icons';
import { UploadFile } from 'antd';

import { createGroup, getGroups } from '../../api/services/group';
import { UploadChangeParam } from 'antd/es/upload';

import { AxiosResponse } from 'axios';
import { Group } from '../../api/types';

export const Groups = () => {
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();
  const [groups, setGroups] = useState<Group[]>([]);
  const [courseTabsKey, setCourseTabKey] = useState<string>('all');
  const [emails, setEmails] = useState<string[]>([]);

  // file
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [uploading, setUploading] = useState(false);

  const onTabChange = (key: string) => {
    setCourseTabKey(key);
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  // set file list
  const handleFileUpload = (info: UploadChangeParam<UploadFile<any>>) => {
    setFileList(info.fileList);

    // Process each file as it is uploaded
    info.fileList.forEach((file: any) => {
      if (file.originFileObj) {
        const reader = new FileReader();
        reader.onload = (e: ProgressEvent<FileReader>) => {
          const content = e.target?.result as string;
          const emailRegex = /[\w.-]+@[\w.-]+\.\w+/g;
          const foundEmails = content.match(emailRegex) || [];
          setEmails((prevEmails) => [...prevEmails, ...foundEmails]);
          console.log(foundEmails);
          message.success(`${file.name} file uploaded successfully`);
        };
        reader.readAsText(file.originFileObj as Blob);
      }
    });
  };

  const submit = (form: FormInstance) => {
    form
      .validateFields()
      .then((values: Record<string, any>) => {
        setUploading(true);
        const group = {
          name: values.name,
          emails: emails,
        };
        createGroup(group)
          .then((res) => {
            console.log(res);
            message.success('Group created successfully');
            setUploading(false);
            setOpen(false);
            fetchGroups();
          })
          .catch((err) => {
            console.log(err);
            message.error('Failed to create group');
            setUploading(false);
          });
      })
      .catch((error: unknown) => {
        if (error instanceof Error) {
          console.log(error.message);
        } else {
          console.log('An unknown error occurred.');
        }
      });
  };

  const fetchGroups = async () => {
    try {
      const response: AxiosResponse = await getGroups();
      setGroups(response.data);
      console.log('groups', response.data);
    } catch (err) {
      console.log('error fetching student groups');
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
                <span>Groups</span>
              </>
            ),
          },
        ]}
      />
      <Col span={24}>
        <Card
          extra={
            <Space>
              <Button icon={<PlusOutlined />} onClick={() => setOpen(true)}>
                New Group
              </Button>
            </Space>
          }
          activeTabKey={courseTabsKey}
          onTabChange={onTabChange}
        >
          <GroupTable data={groups} fetchGroups={fetchGroups} />
        </Card>
      </Col>

      <Modal
        title="New Group"
        open={open}
        onCancel={() => setOpen(false)}
        footer={(_: any, { CancelBtn }) => (
          <>
            <CancelBtn />
            <Button
              loading={uploading}
              onClick={() => submit(form)}
              type="primary"
            >
              Create
            </Button>
          </>
        )}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="Name"
            rules={[{ required: true, message: 'Missing Name' }]}
          >
            <Input placeholder="Name" />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email List"
            rules={[{ required: true, message: 'Missing Email List' }]}
          >
            <Upload
              beforeUpload={() => false}
              onChange={handleFileUpload}
              fileList={fileList}
              multiple
            >
              <Button icon={<UploadOutlined />}>Upload Email List</Button>
            </Upload>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};
