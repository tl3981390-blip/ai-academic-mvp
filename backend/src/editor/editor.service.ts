import { Injectable } from '@nestjs/common';
import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class EditorService {
  private logFile = path.resolve(process.cwd(), 'backend', 'operations.log.json');

  private async safetyCheck(input: string): Promise<{ ok: boolean; reason?: string }> {
    const bannedPatterns = [
      /帮我写整篇/i,
      /代写/i,
      /替我完成毕业论文/i,
      /包过查重/i,
    ];
    for (const pat of bannedPatterns) {
      if (pat.test(input)) {
        return { ok: false, reason: 'Detected high-risk intent (possible代写).' };
      }
    }
    return { ok: true };
  }

  private async callOpenAI(prompt: string) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error('OPENAI_API_KEY not set');
    const resp = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: '你是学术写作助手，严格遵守不代写、不编造事实。' },
        ].concat([{ role: 'user', content: prompt }]),
        max_tokens: 800,
        temperature: 0.2,
      },
      {
        headers: { Authorization: `Bearer ${apiKey}` },
      },
    );
    const text = resp.data.choices?.[0]?.message?.content ?? '';
    return { text, raw: resp.data };
  }

  private appendLog(entry: any) {
    const base = fs.existsSync(this.logFile) ? JSON.parse(fs.readFileSync(this.logFile, 'utf8') || '[]') : [];
    base.push(entry);
    fs.writeFileSync(this.logFile, JSON.stringify(base, null, 2), 'utf8');
  }

  async polish(body: any) {
    const inputText = body.input_text || '';
    const safety = await this.safetyCheck(inputText);
    if (!safety.ok) {
      return { error: 'Rejected', reason: safety.reason };
    }

    const promptTemplate = fs.readFileSync(path.resolve(process.cwd(), 'prompts', 'polish-v1.txt'), 'utf8');
    const prompt = promptTemplate.replace('{input_text}', inputText);

    const aiResp = await this.callOpenAI(prompt);

    const logEntry = {
      id: Date.now(),
      op_type: 'polish',
      prompt_version: 'polish-v1',
      input_excerpt: inputText.slice(0, 500),
      output_excerpt: aiResp.text.slice(0, 500),
      created_at: new Date().toISOString(),
      raw_ai: { usage: aiResp.raw?.usage ?? null },
    };
    this.appendLog(logEntry);

    return {
      output_text: aiResp.text,
      changes_summary: '请参考编辑建议（示例）',
      tokens_used: aiResp.raw?.usage?.total_tokens ?? null,
      prompt_version: 'polish-v1',
    };
  }
}
