import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Card, Form, Input, Radio, Button, Result, Progress, Typography, Spin, Alert, Tag, message } from 'antd';
import dayjs from 'dayjs';
import api, { errMsg } from '../api';

export default function PollPage() {
  const { id } = useParams();
  const [poll, setPoll] = useState(null);
  const [error, setError] = useState('');
  const key = 'voted_' + id;
  const [voted, setVoted] = useState(!!localStorage.getItem(key));
  const [busy, setBusy] = useState(false);

  const load = () => api.get('/polls/' + id).then((r) => setPoll(r.data)).catch((e) => setError(errMsg(e)));
  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, [id]);

  const submit = async (v) => {
    setBusy(true);
    try { await api.post(`/polls/${id}/vote`, v); localStorage.setItem(key, '1'); setVoted(true); message.success('Vote submitted'); }
    catch (e) { message.error(errMsg(e)); if (e.response?.status === 409) { localStorage.setItem(key, '1'); setVoted(true); } load(); }
    setBusy(false);
  };

  if (error) return <Result status="404" title={error} />;
  if (!poll) return <Spin style={{ display: 'block', marginTop: 100 }} />;

  if (poll.ended) {
    const w = poll.winners || [];
    return (
      <Card title={poll.title}>
        <Alert type="success" showIcon style={{ marginBottom: 16 }}
          message={w.length === 0 ? 'Voting closed. No votes were cast.' : w.length > 1 ? `It's a tie: ${w.map((x) => x.text).join(', ')}` : `Winner: ${w[0].text}`} />
        {poll.options.map((o) => (
          <div key={o.id} style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>{o.text}{w.some((x) => x.id === o.id) && <Tag color="gold" style={{ marginLeft: 8 }}>Winner</Tag>}</span>
              <span>{o.percent}%</span>
            </div>
            <Progress percent={o.percent} showInfo={false} />
          </div>
        ))}
        <Typography.Text type="secondary">{poll.total} total votes</Typography.Text>
      </Card>
    );
  }

  if (voted) return <Result status="success" title="Your vote is recorded" subTitle={`Results will be announced on ${dayjs(poll.endTime).format('DD MMM YYYY, hh:mm A')}. Votes can't be changed.`} />;

  return (
    <Card title={poll.title}>
      {poll.description && <Typography.Paragraph>{poll.description}</Typography.Paragraph>}
      <Typography.Paragraph type="secondary">Voting closes {dayjs(poll.endTime).format('DD MMM YYYY, hh:mm A')}. You can vote once and can't edit it afterwards.</Typography.Paragraph>
      <Form layout="vertical" onFinish={submit}>
        <Form.Item name="name" label="Your name" rules={[{ required: true }]}><Input /></Form.Item>
        <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}><Input /></Form.Item>
        <Form.Item name="optionId" label="Your choice" rules={[{ required: true, message: 'Pick an option' }]}>
          <Radio.Group>{poll.options.map((o) => <Radio key={o.id} value={o.id} style={{ display: 'block', margin: '8px 0' }}>{o.text}</Radio>)}</Radio.Group>
        </Form.Item>
        <Button type="primary" htmlType="submit" loading={busy}>Submit vote</Button>
      </Form>
    </Card>
  );
}
