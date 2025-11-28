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

    const { event, task_id, history_items } = req.body;
    
    // 태스크 상태가 "Ready to Publish"로 변경되었을 때만 처리
    if (event === 'taskUpdated') {
      const statusChange = history_items?.find(item => 
        item.field === 'status' && 
        item.after?.status === 'ready to publish'
      );
      
      if (statusChange) {
        console.log(`🔄 태스크 ${task_id}가 발행 준비 상태로 변경됨`);
        
        const automation = new ClickUpBlogAutomation(process.env.CLICKUP_API_TOKEN);
        const task = { id: task_id };
        
        await automation.convertTaskToMarkdown(task);
        
        console.log('✅ 자동 발행 완료');
      }
    }
    
    res.status(200).json({ success: true });
    
  } catch (error) {
    console.error('❌ Webhook 처리 에러:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 수동 트리거 엔드포인트
app.post('/api/process-clickup-tasks', async (req, res) => {
  try {
    const { listId } = req.body;
    const automation = new ClickUpBlogAutomation(process.env.CLICKUP_API_TOKEN);
    
    await automation.processReadyTasks(listId || process.env.CLICKUP_LIST_ID);
    
    res.json({ success: true, message: 'Tasks processed successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`🎣 ClickUp Webhook 서버가 포트 ${PORT}에서 실행 중`);
});