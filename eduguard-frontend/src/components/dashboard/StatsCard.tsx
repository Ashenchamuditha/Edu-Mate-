import { Card, CardProps, Flex,Typography } from 'antd';
import { Pie } from '@ant-design/charts';

type ChartData = {type:string, value:number}[];

type StatsBarChartProps = {
  data: ChartData;
};


const PieChart = ({data}: StatsBarChartProps)=>{

  const config = {
    data,
    height:100,
    autofit:true,
    angleField: 'value',
    colorField: 'type',
    radius: 0.8,
    label: {
      type: 'spider',
      labelHeight: 28,
      content: '{percentage}',
    },
  };

  return <Pie {...config}/>
}

type Props = {
  title: string;
  data: ChartData;
  asCurrency?: boolean;
} & CardProps;

export const StatsCard = ({
  title,
  data,
  ...others
}: Props) => {
  return (
    <Card {...others}>
      <Flex vertical justify='space-between'>
        <Typography.Title level={4} style={{marginTop:0}}>
          {title}
        </Typography.Title>
        
        <PieChart data={data}/>
         
      </Flex>
    </Card>
  );
};
