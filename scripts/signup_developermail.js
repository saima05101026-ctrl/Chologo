const http = require('https');

function request(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => resolve({ statusCode: res.statusCode, headers: res.headers, body }));
    });
    req.on('error', (err) => reject(err));
    if (data) {
      req.write(data);
    }
    req.end();
  });
}

async function test() {
  console.log('Creating mailbox on developermail.com...');
  const res = await request({
    hostname: 'www.developermail.com',
    path: '/api/v1/mailbox',
    method: 'PUT',
    headers: {
      'User-Agent': 'Mozilla/5.0'
    }
  });

  console.log('Response status:', res.statusCode);
  console.log('Response body:', res.body);
}

test();
