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

function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const options = {
      hostname: parsedUrl.hostname,
      path: parsedUrl.pathname + parsedUrl.search,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36'
      }
    };
    http.get(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => resolve(data));
    }).on('error', (err) => reject(err));
  });
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function run() {
  try {
    // 1. Get random email address
    console.log('Generating random email address...');
    const emailsJson = await fetchUrl('https://www.1secmail.com/api/v1/?action=genRandomMailbox&count=1');
    const emails = JSON.parse(emailsJson);
    const email = emails[0];
    const [login, domain] = email.split('@');
    console.log(`Generated email: ${email}`);

    // 2. Sign up on Supabase
    const password = 'Password123';
    console.log(`Signing up on Supabase with password: ${password}`);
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
      console.error('Signup failed:', signUpError);
      return;
    }
    console.log('Signup succeeded. User ID:', signUpData.user.id);
    console.log('Waiting for verification email...');

    // 3. Poll mailbox for confirmation email
    let messageId = null;
    for (let i = 0; i < 20; i++) {
      await delay(3000);
      console.log(`Checking mailbox (attempt ${i + 1}/20)...`);
      const msgsJson = await fetchUrl(`https://www.1secmail.com/api/v1/?action=getMessages&login=${login}&domain=${domain}`);
      const msgs = JSON.parse(msgsJson);
      if (msgs && msgs.length > 0) {
        // Find message from supabase
        const sbMsg = msgs.find(m => m.subject.toLowerCase().includes('confirm') || m.subject.toLowerCase().includes('verify'));
        if (sbMsg) {
          messageId = sbMsg.id;
          console.log(`Found verification email! Message ID: ${messageId}`);
          break;
        }
      }
    }

    if (!messageId) {
      console.error('Verification email not received.');
      return;
    }

    // 4. Read message content
    console.log('Reading verification email content...');
    const msgDetailsJson = await fetchUrl(`https://www.1secmail.com/api/v1/?action=readMessage&login=${login}&domain=${domain}&id=${messageId}`);
    const msgDetails = JSON.parse(msgDetailsJson);
    const body = msgDetails.body;

    // 5. Extract confirmation link
    // Look for href="..." or plain links
    const linkMatch = body.match(/href="([^"]+)"/) || body.match(/(https?:\/\/[^\s<]+)/);
    if (!linkMatch) {
      console.error('Verification link not found in email body.');
      console.log('Email body was:', body);
      return;
    }

    let confirmUrl = linkMatch[1];
    // Replace html entity &amp; with &
    confirmUrl = confirmUrl.replace(/&amp;/g, '&');
    console.log(`Extracted confirmation link: ${confirmUrl}`);

    // 6. Request confirmation link to verify email
    console.log('Visiting confirmation link...');
    const confirmResult = await fetchUrl(confirmUrl);
    console.log('Verification completed!');

    // 7. Verify we can sign in now!
    console.log('Verifying sign in...');
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      console.error('Sign in verification failed:', signInError);
    } else {
      console.log('Sign in verified successfully! Session Token is active.');
      // Save credentials to local file so we can reuse them
      fs.writeFileSync(path.join(__dirname, 'test_credentials.json'), JSON.stringify({ email, password, userId: signInData.user.id }, null, 2));
      console.log('Credentials saved to scripts/test_credentials.json');
    }
  } catch (err) {
    console.error('Unexpected error:', err);
  }
}

run();
