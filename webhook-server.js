const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

const PORT = 3456;
const NOTIFY_FILE = path.join(
  process.env.HOME,
  '.claude/projects/-Users-hellokitty-claudecode-manager-platform/memory/webhook_issues.txt'
);

app.post('/webhook', (req, res) => {
  const event = req.headers['x-github-event'];
  const body = req.body;

  console.log(`[${new Date().toISOString()}] Received: ${event}`);

  if (event === 'issues' && body.action === 'opened') {
    const issue = body.issue;
    const entry = JSON.stringify({
      number: issue.number,
      title: issue.title,
      url: issue.html_url,
      user: issue.user.login,
      createdAt: issue.created_at,
      receivedAt: new Date().toISOString(),
    });

    fs.appendFileSync(NOTIFY_FILE, entry + '\n');
    console.log(` NEW ISSUE #${issue.number}: ${issue.title}`);
  }

  res.status(200).send('ok');
});

app.listen(PORT, () => {
  console.log(`Webhook server listening on http://localhost:${PORT}/webhook`);
});
