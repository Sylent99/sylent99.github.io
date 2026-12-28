import {chromium} from '/home/claude/work/node_modules/playwright-core/index.mjs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
for(const [w,h,n] of [[960,560,'a'],[1600,900,'b'],[400,800,'c']]){const p=await b.newPage({viewport:{width:w,height:h}});await p.route(u=>u.protocol!=='file:',r=>r.abort());await p.goto('file:///home/claude/repo/index.html');await p.waitForTimeout(500);await p.evaluate(()=>{loadGame=()=>{};startGame()});await p.waitForTimeout(900);await p.screenshot({path:'st/ld_'+n+'.png'});await p.evaluate(()=>{document.documentElement.classList.add('padin')});await p.waitForTimeout(200);await p.screenshot({path:'st/ldp_'+n+'.png'})}
await b.close()
