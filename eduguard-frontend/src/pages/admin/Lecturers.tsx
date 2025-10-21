import {
  HomeOutlined,
  BankOutlined,
  PlusOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons";
import {
  Button,
  Card,
  Col,
  Input,
  message,
  Modal,
  Space,
  Table,
  Tabs,
} from "antd";
import { Helmet } from "react-helmet-async";
import { PageHeader } from "../../components";
import { useEffect, useState } from "react";
import {
  inviteLecturer,
  getLecturers,
  getInvitations,
} from "../../api/services/lms";
import { getLoggedInUser } from "../../utils/authUtils";
import TabPane from "antd/es/tabs/TabPane";
import { AxiosResponse } from "axios";
import { removeLecturer } from "../../api/services/Lecturer";

interface Invitation {
  email: string;
  invitationLink: string;
  isAccepted: boolean;
}

interface Lecturer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export const Lecturers = () => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lecturerEmail, setLecturerEmail] = useState("");

  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [lecturers, setLecturers] = useState<Lecturer[]>([]);

  const { confirm } = Modal;

  const loggedInUser = getLoggedInUser();
  const loggedInUserID = loggedInUser?.id;

  const handleLecturer = async () => {
    setLoading(true);
    try {
      const response = await inviteLecturer(lecturerEmail);
      if (response.data.success) {
        message.success(response.data.message || "Lecturer invited successfully!");
        setOpen(false);
        setLecturerEmail("");
        fetchInvitations();
      } else {
        message.error(response.data.message || "Failed to invite lecturer.");
      }
    } catch (error) {
        message.error("Failed to invite lecturer. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchLecturers = async () => {
    try {
      const response: AxiosResponse = await getLecturers();
      setLecturers(response.data);
    } catch {
      console.log("Error fetching Lecturers");
    }
  };

  const fetchInvitations = async () => {
    if (!loggedInUserID) return;
    try {
      const response: AxiosResponse = await getInvitations();
      setInvitations(response.data);
    } catch {
      console.log("Error fetching Lecturer invitations");
    }
  };

  useEffect(() => {
    if (!loggedInUserID) return;
    fetchLecturers();
    fetchInvitations();
  }, [loggedInUserID]);

  const handleRemoveLecturer = (record: Lecturer) => async () => {
    confirm({
      title: "Are you sure you want to remove this Lecturer?",
      icon: <ExclamationCircleOutlined />,
      content: `${record.firstName} ${record.lastName} (${record.email}) will be removed.`,
      okText: "Yes, Remove",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          const response = await removeLecturer(Number(record.id));
          if (response.data.success) {
            message.success(response.data.message || "Lecturer removed successfully!");
            fetchLecturers();
          } else {
            message.error(response.data.message || "Failed to remove Lecturer.");
          }
        } catch (error) {
          message.error("An error occurred while removing the Lecturer.");
        }
      },
      onCancel: () => {
        console.log("Remove action canceled.");
      },
    });
  };

  const columnsInvitations = [
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Invitation Link",
      dataIndex: "invitationLink",
      key: "invitationLink",
      render: (text: string) => <a href={text}>{text}</a>,
    },
    {
      title: "Accepted",
      dataIndex: "accepted",
      key: "accepted",
      render: (accepted: boolean) => (accepted ? "Yes" : "No"),
    },
  ];

  const columnsLecturers = [
    {
      title: "Name",
      key: "name",
      render: (record: Lecturer) => `${record.firstName} ${record.lastName}`,
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Actions",
      key: "actions",
      render: (_: any, record: Lecturer) => (
        <Button danger type="primary" onClick={handleRemoveLecturer(record)}>
          Remove
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Helmet>
        <title>EduMate</title>
      </Helmet>
      <PageHeader
        title={"Lecturers"}
        breadcrumbs={[
          {
            title: (
              <>
                <HomeOutlined />
                <span>home</span>
              </>
            ),
            path: "/",
          },
          {
            title: (
              <>
                <BankOutlined />
                <span>Lecturers</span>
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
                Invite Lecturer
              </Button>
            </Space>
          }
        >
          <Tabs defaultActiveKey="1">
            <TabPane tab="Invitations" key="1">
              <Table
                columns={columnsInvitations}
                dataSource={invitations}
                rowKey="email"
              />
            </TabPane>
            <TabPane tab="Lecturers" key="2">
              <Table
                columns={columnsLecturers}
                dataSource={lecturers}
                rowKey="email"
              />
            </TabPane>
          </Tabs>
        </Card>
      </Col>

      <Modal
        title="New Lecturer"
        open={open}
        onCancel={() => setOpen(false)}
        footer={[
          <Button key="cancel" onClick={() => setOpen(false)}>
            Cancel
          </Button>,
          <Button
            key="submit"
            type="primary"
            loading={loading}
            onClick={handleLecturer}
          >
            Invite
          </Button>,
        ]}
      >
        <Input
          placeholder="Lecturer Email"
          value={lecturerEmail}
          onChange={(e) => setLecturerEmail(e.target.value)}
        />
      </Modal>
    </div>
  );
};
