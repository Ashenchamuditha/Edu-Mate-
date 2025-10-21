import {
  Table,
  TableProps,
  Button,
  Typography,
  Space,
  Modal,
  message,
} from 'antd';
import { removeStudentFromGroup } from '../../api/services/Lecturer';

type Student = {
  email: string;
  firstName: string;
  lastName: string;
};

type Props = {
  students: Student[];
  groupId: number;
  onStudentsUpdated?: () => void;
} & TableProps<any>;

export const StudentTable = ({ students, groupId, onStudentsUpdated }: Props) => {
  
  const handleDeleteStudent = (groupId: string, studentEmail: string) => {
    Modal.confirm({
      title: 'Are you sure you want to delete this Student?',
      content: 'This action cannot be undone.',
      okText: 'Yes',
      okType: 'danger',
      cancelText: 'No',
      onOk: async () => {
        try {
          const response = await removeStudentFromGroup(groupId, "null", [studentEmail]);
          if (response.status === 200) {
            message.success('Student removed successfully');
            if (onStudentsUpdated) {
              onStudentsUpdated();
            }
          } else {
            throw new Error('Failed to remove student');
          }
        } catch (error) {
          console.error('Failed to remove student:', error);
          message.error('Unable to remove student');
        }
      },
    });
  }
  
  const COLUMNS = [
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      render: (_: any, { email }: Student) => (
        <Typography.Paragraph
          ellipsis={{ rows: 1 }}
          
          style={{ marginBottom: 0 }}
        >
          {email}
        </Typography.Paragraph>
      ),
    },
    {
      title: 'Name',
      dataIndex: 'firstName',
      key: 'firstName',
      render: (_: any, { firstName, lastName }: Student) => (
        <Typography.Paragraph
          ellipsis={{ rows: 1 }}
          className="text-capitalize"
          style={{ marginBottom: 0 }}
        >
          {
            firstName + ' ' + lastName
          }
        </Typography.Paragraph>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_:any, student: Student) => (
        <Space>
          <Button type="primary" danger onClick={()=>handleDeleteStudent(groupId.toString(),student.email)}>Delete</Button>
        </Space>
      ),
    },
  ];
  return (
    <Table dataSource={students} columns={COLUMNS}/>
    
  );
};
