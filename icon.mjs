import {chromium} from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage();
const dots=[['#dc3a22',38,40],['#4f9a3a',60,38],['#f7c531',49,52],['#dc3a22',63,58],['#4f9a3a',38,61],['#ecc983',50,67],['#7d3f28',50,34]];
for(const n of[180,192,512]){await p.setViewportSize({width:n,height:n});await p.setContent(`<style>body{margin:0}svg{display:block}</style><svg width="${n}" height="${n}" viewBox="0 0 100 100"><rect width="100" height="100" fill="#08301c"/><circle cx="51" cy="53" r="37" fill="#2d1210" opacity=".15"/><circle cx="50" cy="50" r="37" fill="#e6fff1"/><circle cx="50" cy="50" r="28" fill="none" stroke="#9fd8b8" stroke-width="1.5"/>${dots.map(([c,x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="9" ry="6" fill="${c}" transform="rotate(${i*50} ${x} ${y})"/>`).join('')}</svg>`);await p.screenshot({path:`docs/icon-${n}.png`})}
await b.close();
