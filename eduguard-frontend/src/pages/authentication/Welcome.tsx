import { Button, Flex, Typography } from 'antd';
import { Logo } from '../../components';
import { Link } from 'react-router-dom';

export const WelcomePage = () => {
  return (
    <Flex
      vertical
      gap="large"
      align="center"
      justify="center"
      style={{ height: '80vh' }}
    >
      <Logo color="black" />
      <Typography.Title className="m-0">Welcome to EduMate</Typography.Title>
      <Typography.Text style={{ fontSize: 18 }}>
        Log in to start your journey with our secure and seamless online education.
      </Typography.Text>
        <Button type="primary" size="middle">
          Go to Dashboard
        </Button>
    </Flex>
  );
};
