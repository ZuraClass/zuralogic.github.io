import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium'});
try {
 const page=await browser.newPage({viewport:{width:390,height:880}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const base='http://127.0.0.1:4173/resources/';
 await page.route('https://**',r=>r.abort());
 await page.goto(base+'svg-iconpack-free/');
 const total=await page.evaluate(()=>{
   let count=0;
   for(let i=0;i<30;i++){
     const rows=document.querySelectorAll('#icon-table-body tr');
     if(rows.length!==10)throw Error('Unexpected page size');
     for(const row of rows){
       const link=row.querySelector('a[download]');
       if(decodeURIComponent(link.href.split(',')[1])!==row.querySelector('.ui-copy-svg').dataset.clipboard)throw Error('SVG mismatch');
       count++;
     }
     document.getElementById('nextIcons').click();
   }
   return count;
 });
 assert.equal(total,300);
 await page.selectOption('#catFilter',{index:1});
 assert.match(await page.innerText('#iconPage'),/1–10 \/ 30/);
 await page.fill('#iconSearch','no_match_123');
 assert.equal(await page.locator('tbody tr').count(),0);
 await page.fill('#iconSearch','search');
 assert.ok(await page.locator('tbody tr').count());
 console.log('PASS 300 SVG rows across 30 pages, download/copy parity, category and search');
 await page.goto(base+'formula-library/');
 const first=page.locator('[aria-haspopup=dialog]').first();
 await first.focus();
 await page.keyboard.press('Enter');
 assert.ok(await page.locator('#closeFormula').evaluate(e=>e===document.activeElement));
 await page.keyboard.press('Escape');
 assert.ok(await first.evaluate(e=>e===document.activeElement));
 await page.fill('#searchInput','zz_no_results_90210');
 await page.waitForSelector('[aria-haspopup=dialog]',{state:'detached'});
 assert.deepEqual(errors,[]);
 console.log('PASS formula search and keyboard dialog focus cycle');
} finally {await browser.close()}
