// Local nearest-neighbour classifier with word and character TF-IDF features.
const facts=[
["who is vinay|about yourself|introduce yourself|vinay kaun hai|tell me about vinay|profile summary|introduction|what do you do|kya karte ho|kya karta hai|kaam|karta|who|introduction","Vinay Upadhyay is a Java software developer pursuing an MCA at IIMT University, Meerut. He builds database-backed applications using Java, JDBC and MySQL."],
["skills|technical skills|languages|java skills|tech stack|technologies|kya aata hai|tools|python|coding|expertise|frameworks|programming|backend|database|mysql|jdbc|java experience","Vinay works with Java, Swing, JDBC, MySQL and OpenCV. He also uses Python, Node.js, REST APIs and Git. His Java projects include ExamClone and an ATM simulator."],
["projects|portfolio|show projects|what have you built|work samples|projects batao|kya banaya hai|project list|java projects|best project|kaun se project banaye","Vinay’s résumé features ExamClone, a webcam-monitored exam system, and an ATM & Banking Simulator. Both use Java Swing, JDBC and MySQL. His portfolio also includes Kiosk Replacer for QR ordering."],
["examclone|exams|exam clone|face detection|camera|opencv|webcam|proctoring|online examination|explain examclone|exam monitoring|exam kaise kaam karta hai|facial verification|student|cheating|examclone technology|screenshot|multiple faces|warnings|disqualification|incident report|exam timer","Vinay built ExamClone in NetBeans using Java Swing, OpenCV, JDBC and MySQL. Admins register students, schedule exams and manage questions. Face verification and live webcam monitoring support multiple-face warnings, incident screenshots and disqualification controls. Timed submission leads to automatic scoring."],
["kiosk|kiosk replacer|qr code|ordering|food|restaurant|kitchen|node js|rest api project|payment|kiosk kaise chalta hai","Kiosk Replacer uses Node.js, REST APIs and MySQL. A QR code opens an outlet menu. Simulated checkout sends the order to a kitchen queue, and staff update its status in the dashboard."],
["atm|banking simulator|bank|withdraw|balance|pin|deposit|atm project|transaction history|insufficient funds|banking project|atm simulator|withdrawal|exception handling","Vinay built a Java Swing ATM simulator in NetBeans. Users sign in with a PIN, deposit or withdraw funds, check balances and review transactions. The app validates input, handles exceptions and blocks withdrawals above the available balance. JDBC connects it to MySQL records for customers, balances and transactions."],
["education|college|university|mca|study|degree|sgpa|padhai|qualification|graduation|iimt|where do you study","Vinay is pursuing an MCA at IIMT University, Meerut (2025–2027). His résumé lists an SGPA of 8.48."],
["hire vinay|contact|email|reach out|interview|connect|how to hire|mail id|sampark|phone number","For hiring or interviews, email Vinay at upvinay101@gmail.com. His LinkedIn profile is linked in the footer."],
["available|availability|open to work|job location|full time|location|cities|pune|gurugram|delhi|where based|kahan|job chahiye|roles|opportunities|looking for work","Vinay is based in Meerut and is open to full-time software developer roles in Delhi NCR, Gurugram and Pune. Contact him at upvinay101@gmail.com."],
["resume|cv|résumé|download resume|biodata","Use the Résumé button below Vinay’s introduction to download his one-page PDF."],
["github|source code|repository|github profile","Vinay’s GitHub profile is github.com/upvinay. The GitHub link in the footer opens his profile."],
["linkedin|linked in","Find Vinay at linkedin.com/in/vinayupadhyay983579/ or use the LinkedIn link in the footer."],
["hi|hello|hey|namaste|hii","Hi! Ask me about Vinay’s Java projects, education, skills or availability."]
];
const features=s=>{
 const a=s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').match(/[a-z0-9]+/g)||[];
 const f=new Set();
 for(const w of a.filter(x=>!('the a an of his what how is are and i you in me do does for your ke ka ki se hai hain ko ho about tell vinay upadhyay please batao explain kaise kaam karta karte chalta'.split(' ').includes(x)))){
 f.add(w);const v='^'+w+'$';if(w.length>3)for(let j=0;j<v.length-2;j++)f.add('#'+v.slice(j,j+3))}
 return [...f]
};
const df=new Map(),samples=facts.flatMap(([questions,answer])=>questions.split('|').map(q=>({x:features(q),answer}))).filter(o=>o.x.length);
for(const {x} of samples)for(const k of x)df.set(k,(df.get(k)||0)+1);
const weight=k=>(k.startsWith('#')?.17:1)*Math.log(1+samples.length/(df.get(k)||1))**2;
function reply(q){
 const unknown="I don’t have that information in Vinay’s portfolio. You can ask him at upvinay101@gmail.com.";
 if(/\b(salary|package|age|dob|religion|address|employer|internship|years|ctc|married|birthday|stipend|notice|company|companies|income|password|private|weakness|limitations|client|clients)\b/i.test(q))return unknown;
 const exam=/\b(exam\s*clone|exams?|proctoring)\b/i.test(q), atm=/\b(atm|banking)\b/i.test(q);
 if(exam&&atm)return facts[2][1];
 if(exam&&/database|mysql|jdbc|schema|transaction/i.test(q))return "Vinay designed ExamClone’s MySQL database for registration, scheduling, questions and automated results. He used JDBC for transaction management and validated inputs before saving records.";
 if(exam)return facts[3][1];
 if(atm)return facts[5][1];
 if(/\bkiosk\b/i.test(q))return facts[4][1];
 if(/\bprojects\b/i.test(q))return facts[2][1];
 const terms=features(q);if(!terms.length&&/vinay/i.test(q))return facts[0][1];
 let best=.38,result=unknown;
 for(const {x,answer} of samples){
 const common=x.filter(k=>terms.includes(k));
 const score=common.reduce((a,k)=>a+weight(k),0)/Math.sqrt(x.reduce((a,k)=>a+weight(k),0)*terms.reduce((a,k)=>a+(df.has(k)?weight(k):weight(k)*.2),0));
 if(score>best){best=score;result=answer}
 }return result
}
const el=s=>document.querySelector(s),dialog=el('dialog'),input=el('input'),log=el('#log');
el('.ask').onclick=()=>{dialog.showModal();input.focus()};
el('#closeChat').onclick=()=>dialog.close();
function ask(q){if(!q.trim())return;for(const t of [q,reply(q)]){const p=document.createElement('p');p.textContent=t;if(t===q)p.className='user';log.append(p)}log.scrollTop=log.scrollHeight;input.value='';input.focus()}
el('form').onsubmit=e=>{e.preventDefault();ask(input.value)};
el('#prompts').onclick=e=>{if(e.target.tagName==='BUTTON')ask(e.target.textContent)};
const c=el('canvas'),ctx=c.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
let w,h,prev=-100;
function resize(){w=c.clientWidth;h=c.clientHeight;const scale=Math.min(devicePixelRatio,2);c.width=w*scale;c.height=h*scale;ctx.setTransform(scale,0,0,scale,0,0);draw(0)}
function draw(ms){
 const t=reduce.matches?0:ms/4000, mobile=w<=740;
 ctx.clearRect(0,0,w,h);
 for(let i=1;i<145;i++){ctx.fillStyle='rgba(198,181,255,'+(.35+.25*Math.sin(i+t*4))+')';ctx.fillRect((i*7919.4)%w,(i*i*23.1)%h,i%4?1:2,i%4?1:2)}
 const g=ctx.createLinearGradient(0,0,w,0);g.addColorStop(0,'#48289222');g.addColorStop(.33,'#7a54ff11');g.addColorStop(.63,'#b092ff99');g.addColorStop(1,'#9660ffdd');
 ctx.strokeStyle=g;ctx.lineWidth=.8;
 for(let j=0;j<36;j++){
 ctx.beginPath();for(let x=0;x<=w+8;x+=7){let u=x/w,v=j/36;
 const y=(mobile?.25:.66)*h+(mobile?58:h*.17)*Math.sin(6*u+v*1.4+t*.55)+v*65+35*Math.cos(u*11+v*2-t)-u*50;
 ctx.lineTo(x,y)}ctx.stroke()}
}
function frame(t){if(!reduce.matches&&!document.hidden&&t-prev>48){draw(t);prev=t}requestAnimationFrame(frame)}
resize();addEventListener('resize',resize);requestAnimationFrame(frame)
