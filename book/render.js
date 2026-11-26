const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox','--allow-file-access-from-files']});
  const p = await b.newPage();
  await p.goto('file://' + __dirname + '/book.html', {waitUntil: 'load'});
  await p.waitForFunction(() => document.querySelectorAll('.pagedjs_page').length > 0 && window.PagedPolyfill, {timeout: 120000});
  await new Promise(r => setTimeout(r, 4000));
  const n = await p.evaluate(() => document.querySelectorAll('.pagedjs_page').length);
  await p.pdf({path: 'book.pdf', preferCSSPageSize: true, printBackground: true});
  console.log('pages', n);
  await b.close();
})();
