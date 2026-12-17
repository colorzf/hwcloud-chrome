'use strict';

const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require(path.join(process.env.PLAYWRIGHT_DRIVER_PATH, 'package'));

async function main() {
  assert.equal(process.env.CHROME_PATH, '/usr/bin/google-chrome-stable');
  const server = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'text/html');
    res.end('<!doctype html><title>Chrome smoke test</title><p>ok</p>');
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({
      executablePath: process.env.CHROME_PATH,
      headless: false,
      args: ['--no-sandbox', '--disable-dev-shm-usage'],
    });
    for (const userAgent of [undefined,
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36']) {
      const context = await browser.newContext(userAgent ? { userAgent } : {});
      try {
        const page = await context.newPage();
        const requestPromise = page.waitForRequest(req => req.isNavigationRequest());
        const response = await page.goto(`http://127.0.0.1:${server.address().port}/`);
        const request = await requestPromise;
        const headers = await request.allHeaders();
        assert.equal(response.status(), 200);
        assert.match(headers['sec-ch-ua'], /"Google Chrome"/);
        if (userAgent) assert.equal(headers['user-agent'], userAgent);
        console.log(JSON.stringify({
          scenario: userAgent ? 'upstream Windows UA' : 'native Chrome UA',
          browserVersion: browser.version(),
          userAgent: headers['user-agent'],
          clientHints: headers['sec-ch-ua'],
        }));
      } finally {
        await context.close();
      }
    }
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
