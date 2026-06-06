const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
const http = require('https');

// Read .env.local manually
const envPath = path.join(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
  const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (match) {
    let value = match[2] ? match[2].trim() : '';
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    env[match[1]] = value;
  }
});

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

function request(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => resolve({ statusCode: res.statusCode, headers: res.headers, body }));
    });
    req.on('error', (err) => reject(err));
    if (postData) {
      req.write(postData);
    }
    req.end();
  });
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function run() {
  try {
    // 1. Get domain list from mail.tm
    console.log('Fetching mail.tm domains...');
    const domainsRes = await request({
      hostname: 'api.mail.tm',
      path: '/domains',
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0'
      }
    });

    if (domainsRes.statusCode !== 200) {
      throw new Error(`Failed to get domains: ${domainsRes.statusCode} - ${domainsRes.body}`);
    }

    console.log('Domains API Response:', domainsRes.body);
    const domainsData = JSON.parse(domainsRes.body);
    const domain = Array.isArray(domainsData) 
      ? domainsData[0].domain 
      : (domainsData['hydra:member'] ? domainsData['hydra:member'][0].domain : null);
    if (!domain) {
      throw new Error(`Failed to parse domain from: ${domainsRes.body}`);
    }
    const email = `testuser_${Date.now()}@${domain}`;
    const password = 'Password123';
    console.log(`Using email: ${email}`);

    // 2. Create account on mail.tm
    console.log('Creating mail.tm account...');
    const accountData = JSON.stringify({ address: email, password: password });
    const createAccountRes = await request({
      hostname: 'api.mail.tm',
      path: '/accounts',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Content-Length': Buffer.byteLength(accountData),
        'User-Agent': 'Mozilla/5.0'
      }
    }, accountData);

    if (createAccountRes.statusCode !== 201) {
      throw new Error(`Failed to create mail.tm account: ${createAccountRes.statusCode} - ${createAccountRes.body}`);
    }

    // 3. Get JWT token from mail.tm
    console.log('Getting mail.tm token...');
    const tokenPayload = JSON.stringify({ address: email, password: password });
    const tokenRes = await request({
      hostname: 'api.mail.tm',
      path: '/token',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Content-Length': Buffer.byteLength(tokenPayload),
        'User-Agent': 'Mozilla/5.0'
      }
    }, tokenPayload);

    if (tokenRes.statusCode !== 200) {
      throw new Error(`Failed to get token: ${tokenRes.statusCode} - ${tokenRes.body}`);
    }

    const tokenData = JSON.parse(tokenRes.body);
    const mailtmToken = tokenData.token;
    console.log('Got mail.tm token.');

    // 4. Sign up on Supabase
    console.log(`Signing up on Supabase with email: ${email}`);
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: 'Test Explorer'
        }
      }
    });

    if (signUpError) {
      throw new Error(`Supabase signup failed: ${signUpError.message}`);
    }

    console.log('Supabase signup completed. User ID:', signUpData.user.id);
    console.log('Waiting for verification email...');

    // 5. Poll messages on mail.tm
    let messageId = null;
    for (let i = 0; i < 20; i++) {
      await delay(3000);
      console.log(`Checking mail.tm inbox (attempt ${i + 1}/20)...`);
      const msgListRes = await request({
        hostname: 'api.mail.tm',
        path: '/messages',
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${mailtmToken}`,
          'Accept': 'application/json',
          'User-Agent': 'Mozilla/5.0'
        }
      });

      if (msgListRes.statusCode === 200) {
        const msgList = JSON.parse(msgListRes.body)['hydra:member'];
        if (msgList && msgList.length > 0) {
          const confirmMsg = msgList.find(m => m.subject.toLowerCase().includes('confirm') || m.subject.toLowerCase().includes('verify'));
          if (confirmMsg) {
            messageId = confirmMsg.id;
            console.log(`Found confirmation email! ID: ${messageId}`);
            break;
          }
        }
      }
    }

    if (!messageId) {
      throw new Error('Verification email not received on mail.tm.');
    }

    // 6. Get message body
    console.log('Fetching email message content...');
    const messageDetailRes = await request({
      hostname: 'api.mail.tm',
      path: `/messages/${messageId}`,
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${mailtmToken}`,
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0'
      }
    });

    if (messageDetailRes.statusCode !== 200) {
      throw new Error(`Failed to fetch email detail: ${messageDetailRes.statusCode}`);
    }

    const messageDetails = JSON.parse(messageDetailRes.body);
    const htmlBody = messageDetails.html ? messageDetails.html.join('\n') : messageDetails.text;

    // 7. Extract link
    const linkMatch = htmlBody.match(/href="([^"]+)"/) || htmlBody.match(/(https?:\/\/[^\s"<]+)/);
    if (!linkMatch) {
      throw new Error('Confirmation link not found in email body.');
    }

    let confirmUrl = linkMatch[1];
    confirmUrl = confirmUrl.replace(/&amp;/g, '&');
    console.log(`Confirmation URL: ${confirmUrl}`);

    // 8. Visit the link to verify email
    console.log('Visiting confirmation link...');
    const parsedConfirmUrl = new URL(confirmUrl);
    const confirmVisitRes = await request({
      hostname: parsedConfirmUrl.hostname,
      path: parsedConfirmUrl.pathname + parsedConfirmUrl.search,
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0'
      }
    });

    console.log(`Visited confirmation link. Status code: ${confirmVisitRes.statusCode}`);
    console.log('Waiting 3 seconds for Supabase to process verification...');
    await delay(3000);

    // 9. Sign in verification
    console.log('Signing in on Supabase...');
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      throw new Error(`Supabase signin verification failed: ${signInError.message}`);
    }

    console.log('Sign in verified successfully!');
    fs.writeFileSync(path.join(__dirname, 'test_credentials.json'), JSON.stringify({ email, password, userId: signInData.user.id }, null, 2));
    console.log('Credentials saved to scripts/test_credentials.json');
  } catch (err) {
    console.error('Process error:', err.message || err);
  }
}

run();
