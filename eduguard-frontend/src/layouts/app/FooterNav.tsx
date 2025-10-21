import { Layout, Row } from 'antd';
import { useMediaQuery } from 'react-responsive';

const { Footer } = Layout;

type FooterNavProps = React.HTMLAttributes<HTMLDivElement>;

const FooterNav = ({ ...others }: FooterNavProps) => {
  const isMobile = useMediaQuery({ maxWidth: 769 });

  return (
    <Footer {...others}>
      <Row
        style={{ minHeight: isMobile ? 'auto' : '30px', overflow: 'hidden' }}
        justify="center"
        align="middle"
      >
        EduMate © 
      </Row>
    </Footer>
  );
};

export default FooterNav;
