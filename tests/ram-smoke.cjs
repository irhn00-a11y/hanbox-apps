const assert = require('node:assert/strict');
const { chromium, devices } = require('playwright');

const site = process.argv[2] || 'http://localhost:8000/';
const appUrl = new URL('ram/', site).href;

async function checkLayout(page) {
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
}

async function play(page, name) {
  await page.getByRole('button', { name }).click();
  await page.getByRole('button', { name: '準備OK' }).click();
}

async function waitForFeedback(page, duration) {
  const feedback = page.locator('#feedback');
  assert.equal(await feedback.innerText(), '正解！');
  await page.clock.runFor(duration - 1);
  assert.equal(await feedback.innerText(), '正解！');
  await page.clock.runFor(1);
  assert.equal(await page.getByText('正解！', { exact: true }).count(), 0);
}

async function answerDigits(page, digits) {
  for (const digit of digits) await page.getByRole('button', { name: digit, exact: true }).click();
  await page.getByRole('button', { name: '決定' }).click();
  await waitForFeedback(page, 800);
}

async function finish(page) {
  assert.equal(await page.locator('.stat').innerText(), '100%');
  await page.getByRole('button', { name: '結果を見る' }).click();
  await page.getByRole('heading', { name: 'おつかれさま！' }).waitFor();
  await page.getByRole('button', { name: 'ホームに戻る' }).click();
}

async function main() {
  const browser = await chromium.launch();
  try {
    const desktop = await browser.newPage();
    assert.equal((await desktop.goto(site)).status(), 200);
    await desktop.getByRole('link', { name: 'RAMで遊ぶ' }).click();
    assert.equal(desktop.url(), appUrl);
    await desktop.getByRole('heading', { name: '今日の脳トレ' }).waitFor();
    await checkLayout(desktop);
    await desktop.close();

    const page = await browser.newPage({ ...devices['Pixel 7'], viewport: { width: 320, height: 720 } });
    const errors = [];
    const external = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => {
      const url = new URL(request.url());
      if (['https:', 'http:'].includes(url.protocol) && url.origin !== new URL(site).origin) external.push(url.href);
    });
    await page.clock.install();
    assert.equal((await page.goto(appUrl)).status(), 200);
    await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now()) + 100));
    await checkLayout(page);

    await play(page, /N-back/);
    const letters = [];
    for (let round = 0; round < 20; round++) {
      const letter = await page.locator('.number').innerText();
      if (round < 2) await page.clock.runFor(850);
      else {
        await page.getByRole('button', { name: letter === letters[round - 2] ? '一致' : '違う', exact: true }).click();
        await waitForFeedback(page, 640);
      }
      letters.push(letter);
    }
    await finish(page);
    assert.match(await page.getByRole('button', { name: /N-back/ }).innerText(), /3-back/);

    await play(page, /逆順記憶/);
    for (let round = 0; round < 4; round++) {
      const digits = (await page.locator('.number').innerText()).split(' ').reverse();
      await page.clock.runFor(1950);
      await checkLayout(page);
      await answerDigits(page, digits);
    }
    await finish(page);

    await play(page, /空間記憶/);
    for (let round = 0; round < 4; round++) {
      const tiles = [];
      for (let index = 0; index < 3; index++) {
        await page.clock.runFor(100);
        tiles.push(await page.locator('.tile.lit').getAttribute('aria-label'));
        await page.clock.runFor(680);
      }
      await page.clock.runFor(350);
      await checkLayout(page);
      for (const tile of tiles) await page.getByRole('button', { name: tile, exact: true }).tap();
      await waitForFeedback(page, 800);
    }
    await finish(page);

    await play(page, /並行処理/);
    for (let round = 0; round < 4; round++) {
      const digits = [];
      for (let index = 0; index < 2; index++) {
        digits.push(await page.locator('.number').innerText());
        await page.clock.runFor(850);
        const [a, b, c] = (await page.locator('.number').innerText()).split(/[＋＝]/).map(Number);
        await page.getByRole('button', { name: a + b === c ? '正しい' : '誤り', exact: true }).tap();
        await waitForFeedback(page, 600);
      }
      await answerDigits(page, digits);
    }
    await finish(page);

    await page.reload();
    assert.equal(await page.locator('.history .entry').count(), 4);
    const downloadEvent = page.waitForEvent('download');
    await page.getByRole('button', { name: 'JSON出力' }).click();
    const download = await downloadEvent;
    assert.equal(download.suggestedFilename(), 'hanbox-ram-history.json');
    const json = JSON.parse(await require('node:fs/promises').readFile(await download.path(), 'utf8'));
    assert.equal(json.schema, 1);
    assert.ok(json.history.every(item => item.version === '0.2'));
    assert.deepEqual(json.history.map(item => item.mode), ['nback', 'reverse', 'spatial', 'span']);

    await page.getByRole('button', { name: '固定テストを開始' }).click();
    assert.match(await page.locator('#app').innerText(), /2つ前/);
    await page.getByRole('button', { name: '準備OK' }).click();
    page.once('dialog', dialog => dialog.accept());
    await page.getByRole('button', { name: '終了', exact: true }).click();
    await page.clock.runFor(2000);
    assert.equal(await page.locator('.history .entry').count(), 4);
    await checkLayout(page);
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    console.log(`PASS: desktop and 320px touch Chromium, 4 games, fixed start/exit, history, JSON, no external requests (${appUrl})`);
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
