import { Card, Form, Input, Button, Typography, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api';

export default function AdminLogin() {
  const nav = useNavigate();
  const onFinish = async (v) => {
    try { const { data } = await api.post('/admin/login', v); localStorage.setItem('adminToken', data.token); nav('/admin'); }
    catch (e) { message.error(errMsg(e)); }
  };
  return (
    <Card style={{ maxWidth: 380, margin: '80px auto' }}>
      <Typography.Title level={3}>Admin login</Typography.Title>
      <Form layout="vertical" onFinish={onFinish}>
        <Form.Item name="username" label="Username" rules={[{ required: true }]}><Input /></Form.Item>
        <Form.Item name="password" label="Password" rules={[{ required: true }]}><Input.Password /></Form.Item>
        <Button type="primary" htmlType="submit" block>Log in</Button>
      </Form>
    </Card>
  );
}
