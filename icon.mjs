import {chromium} from 'playwright-core';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage();
const dots=[['#16c566',38,40],['#129a50',60,38],['#7dffb8',49,52],['#16c566',63,58],['#129a50',38,61],['#5cf0a2',50,67],['#0c7a3f',50,34]];
for(const n of[180,192,512]){await p.setViewportSize({width:n,height:n});await p.setContent(`<style>body{margin:0}svg{display:block}</style><svg width="${n}" height="${n}" viewBox="0 0 100 100"><rect width="100" height="100" fill="#03130b"/><circle cx="50" cy="50" r="37" fill="#062415" stroke="#1aff80" stroke-width="3"/><circle cx="50" cy="50" r="28" fill="none" stroke="#15a258" stroke-width="1.5"/>${dots.map(([c,x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="9" ry="6" fill="${c}" transform="rotate(${i*50} ${x} ${y})"/>`).join('')}</svg>`);await p.screenshot({path:`docs/icon-${n}.png`})}
await b.close();
