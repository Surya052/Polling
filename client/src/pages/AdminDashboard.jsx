import { useEffect, useState } from 'react';
import { Card, Form, Input, Button, DatePicker, Space, Typography, Progress, Tag, Popconfirm, message, Empty } from 'antd';
import { PlusOutlined, MinusCircleOutlined, CopyOutlined, LogoutOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api';

export default function AdminDashboard() {
  const [polls, setPolls] = useState([]);
  const [form] = Form.useForm();
  const nav = useNavigate();

  const load = async () => {
    try { setPolls((await api.get('/admin/polls')).data); }
    catch (e) { if (e.response?.status === 401) { localStorage.removeItem('adminToken'); nav('/admin/login'); } }
  };
  useEffect(() => { load(); const t = setInterval(load, 10000); return () => clearInterval(t); }, []);

  const create = async (v) => {
    try {
      await api.post('/admin/polls', { ...v, endTime: v.endTime.toISOString() });
      message.success('Poll published'); form.resetFields(); load();
    } catch (e) { message.error(errMsg(e)); }
  };
  const link = (id) => `${window.location.origin}/poll/${id}`;

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Space style={{ justifyContent: 'space-between', width: '100%' }}>
        <Typography.Title level={2} style={{ margin: 0 }}>Voting admin</Typography.Title>
        <Button icon={<LogoutOutlined />} onClick={() => { localStorage.removeItem('adminToken'); nav('/admin/login'); }}>Log out</Button>
      </Space>

      <Card title="Create a poll">
        <Form form={form} layout="vertical" onFinish={create} initialValues={{ options: ['', ''] }}>
          <Form.Item name="title" label="Question" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="description" label="Description (optional)"><Input.TextArea rows={2} /></Form.Item>
          <Form.List name="options">
            {(fields, { add, remove }) => (<>
              {fields.map((f, i) => (
                <Space key={f.key} align="baseline" style={{ display: 'flex' }}>
                  <Form.Item {...f} label={i === 0 ? 'Options' : ''} rules={[{ required: true, message: 'Enter an option' }]}>
                    <Input placeholder={`Option ${i + 1}`} style={{ width: 360 }} />
                  </Form.Item>
                  {fields.length > 2 && <MinusCircleOutlined onClick={() => remove(f.name)} />}
                </Space>
              ))}
              <Form.Item><Button type="dashed" icon={<PlusOutlined />} onClick={() => add()}>Add option</Button></Form.Item>
            </>)}
          </Form.List>
          <Form.Item name="endTime" label="Result time (voting closes, winner announced)" rules={[{ required: true }]}>
            <DatePicker showTime disabledDate={(d) => d < dayjs().startOf('day')} />
          </Form.Item>
          <Button type="primary" htmlType="submit">Publish poll</Button>
        </Form>
      </Card>

      {polls.length === 0 && <Empty description="No polls yet. Create one above." />}
      {polls.map((p) => (
        <Card key={p.id} title={p.title}
          extra={<Space>
            <Tag color={p.ended ? 'red' : 'green'}>{p.ended ? 'Closed' : 'Open'}</Tag>
            <Button size="small" icon={<CopyOutlined />} onClick={() => { navigator.clipboard.writeText(link(p.id)); message.success('Link copied'); }}>Copy link</Button>
            <Popconfirm title="Delete this poll?" onConfirm={async () => { await api.delete('/admin/polls/' + p.id); load(); }}><Button size="small" danger>Delete</Button></Popconfirm>
          </Space>}>
          <Typography.Paragraph type="secondary">
            {p.total} vote{p.total !== 1 && 's'} - result time {dayjs(p.endTime).format('DD MMM YYYY, hh:mm A')}
          </Typography.Paragraph>
          {p.options.map((o) => (
            <div key={o.id} style={{ marginBottom: 12 }}>
              <Space style={{ justifyContent: 'space-between', width: '100%' }}>
                <span>{o.text}{p.ended && p.winners.some((w) => w.id === o.id) && <Tag color="gold" style={{ marginLeft: 8 }}>Winner</Tag>}</span>
                <span>{o.votes} votes ({o.percent}%)</span>
              </Space>
              <Progress percent={o.percent} showInfo={false} />
            </div>
          ))}
        </Card>
      ))}
    </Space>
  );
}
