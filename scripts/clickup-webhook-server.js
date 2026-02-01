const express = require('express');
const crypto = require('crypto');
const { ClickUpBlogAutomation } = require('./clickup-to-md');

const app = express();
app.use(express.json());

// ClickUp Webhook 시크릿 검증
function verifyWebhookSignature(payload, signature, secret) {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

// ClickUp Webhook 엔드포인트
app.post('/webhook/clickup', async (req, res) => {
  try {
    const signature = req.headers['x-signature'];
    const webhookSecret = process.env.CLICKUP_WEBHOOK_SECRET;
    
    // 시그니처 검증 (선택사항)
    if (webhookSecret && signature) {
      const isValid = verifyWebhookSignature(
        JSON.stringify(req.body),
        signature,
        webhookSecret
      );
      
      if (!isValid) {
        return res.status(401).json({ error: 'Invalid signature' });
      }
    }

    const { event, doc_id, history_items } = req.body;
    
    // Doc이 업데이트되었을 때 처리
    if (event === 'docUpdated' || event === 'docCreated') {
      console.log(`🔄 Doc ${doc_id}가 업데이트됨`);
      
      const apiToken = process.env.CLICKUP_API_TOKEN;
      const spaceId = process.env.CLICKUP_SPACE_ID;
      const folderId = process.env.CLICKUP_FOLDER_ID || null;
      
      if (!apiToken || (!spaceId && !folderId)) {
        return res.status(500).json({ error: 'Missing API credentials (API token and Space or Folder ID)' });
      }
      
      const automation = new ClickUpBlogAutomation(apiToken, spaceId, folderId);
      const { year, week } = automation.getCurrentWeek();
      const doc = { id: doc_id };
      
      await automation.convertDocToMarkdown(doc, year, week);
      
      console.log('✅ 자동 발행 완료');
    }
    
    res.status(200).json({ success: true });
    
  } catch (error) {
    console.error('❌ Webhook 처리 에러:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 수동 트리거 엔드포인트
app.post('/api/process-clickup-docs', async (req, res) => {
  try {
    const apiToken = process.env.CLICKUP_API_TOKEN;
    const spaceId = process.env.CLICKUP_SPACE_ID;
    const folderId = process.env.CLICKUP_FOLDER_ID || null;
    
    if (!apiToken || (!spaceId && !folderId)) {
      return res.status(500).json({ error: 'Missing API credentials (API token and Space or Folder ID)' });
    }
    
    const automation = new ClickUpBlogAutomation(apiToken, spaceId, folderId);
    await automation.processCurrentAndUpcomingWeeks();
    
    res.json({ success: true, message: 'Docs processed successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`🎣 ClickUp Webhook 서버가 포트 ${PORT}에서 실행 중`);
});