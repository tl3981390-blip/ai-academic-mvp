import { useState } from 'react';
import axios from 'axios';

export default function Home() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const apiBase = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4000/api/v1';

  const handlePolish = async () => {
    setLoading(true);
    setOutput('');
    try {
      const resp = await axios.post(`${apiBase}/editor/polish`, {
        input_text: input,
        language: 'zh',
        settings: { level: 'academic', preserve_meaning: true },
      });
      setOutput(resp.data.output_text ?? JSON.stringify(resp.data));
    } catch (err: any) {
      setOutput('Error: ' + (err.response?.data?.reason || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 24, maxWidth: 900, margin: '0 auto', fontFamily: 'Arial, sans-serif' }}>
      <h1 style={{ color: '#5b21b6' }}>AI 学术写作助手 - 编辑器示例</h1>
      <textarea rows={10} style={{ width: '100%', fontSize: 14 }} value={input} onChange={(e) => setInput(e.target.value)} />
      <div style={{ marginTop: 12 }}>
        <button onClick={handlePolish} disabled={!input || loading} style={{ background: '#6d28d9', color: '#fff', padding: '8px 16px', border: 'none', borderRadius: 6 }}>
          润色（polish）
        </button>
      </div>
      <h3>输出</h3>
      <pre style={{ background: '#f7f7f7', padding: 12 }}>{loading ? '生成中...' : output}</pre>
    </div>
  );
}
