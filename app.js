const $=id=>document.getElementById(id);
const digits=s=>s.replace(/\D/g,'');
const build=(n,m)=>`https://wa.me/${n}`+(m?`?text=${encodeURIComponent(m)}`:'');
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let current='',hist=[];
try{hist=JSON.parse(localStorage.getItem('wamHist'))||[]}catch{}
const save=()=>{try{localStorage.setItem('wamHist',JSON.stringify(hist))}catch{}};

function preview(){
  const m=$('msg').value;
  $('count').textContent=m.length+' characters';
  $('preview').innerHTML=esc(m||'Your message appears here').replace(/\*([^*\n]+)\*/g,'<b>$1</b>').replace(/_([^_\n]+)_/g,'<i>$1</i>').replace(/~([^~\n]+)~/g,'<s>$1</s>');
}
function snippet(){
  $('code').value=current?`<a href="${current}" target="_blank" rel="noopener" style="display:inline-block;background:#075e54;color:#fff;padding:12px 20px;border-radius:30px;text-decoration:none">${esc($('label').value)}</a>`:'';
}
function qr(){
  if(!current)return;
  const box=$('qrbox');box.textContent='';
  try{new QRCode(box,{text:current,width:240,height:240,colorDark:$('color').value,correctLevel:QRCode.CorrectLevel.M});$('dl').disabled=false}
  catch{box.textContent='QR code unavailable. Try a shorter message.';$('dl').disabled=true}
}
function history_(){
  $('hist').textContent=hist.length?'':'No links yet. Create one above.';
  hist.forEach(u=>{const li=document.createElement('li'),a=document.createElement('a');a.href=a.textContent=u;a.target='_blank';a.rel='noopener';li.append(a);$('hist').append(li)});
}
async function copy(text,btn){
  if(!text)return;
  const old=btn.textContent;
  try{await navigator.clipboard.writeText(text);btn.textContent='Copied'}catch{btn.textContent='Select the text and copy it'}
  setTimeout(()=>btn.textContent=old,1800);
}
function reset(){current='';$('result').hidden=true;$('dl').disabled=true;$('qrbox').textContent='Your QR code appears here';snippet()}

$('make').onclick=()=>{
  const raw=$('phone').value.trim();
  const num=raw.startsWith('+')?digits(raw):digits($('cc').value)+digits(raw).replace(/^0+/,'');
  if(!digits(raw)||num.length<8||num.length>15){reset();$('status').textContent='Enter a valid phone number and country code.';return}
  current=build(num,$('msg').value);
  $('link').value=$('open').href=current;$('result').hidden=false;$('status').textContent='Link created.';
  hist=[current,...hist.filter(u=>u!==current)].slice(0,8);save();history_();qr();snippet();
};
['cc','phone','msg'].forEach(i=>$(i).addEventListener('input',()=>{reset();$('status').textContent=''}));
$('msg').addEventListener('input',preview);
document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{
  const t=$('msg'),s=t.selectionStart,e=t.selectionEnd,w=b.dataset.w;
  t.setRangeText(w+(t.value.slice(s,e)||'text')+w,s,e,'end');t.dispatchEvent(new Event('input'));t.focus();
});
document.querySelectorAll('.tpl').forEach(b=>b.onclick=()=>{$('msg').value=b.dataset.t;$('msg').dispatchEvent(new Event('input'));$('generator').scrollIntoView()});
$('copy').onclick=e=>copy(current,e.currentTarget);
$('copycode').onclick=e=>copy($('code').value,e.currentTarget);
$('share').onclick=e=>navigator.share?navigator.share({url:current}).catch(()=>{}):copy(current,e.currentTarget);
$('color').oninput=qr;$('label').oninput=snippet;
$('dl').onclick=()=>{
  const c=$('qrbox').querySelector('canvas');if(!c)return;
  const out=document.createElement('canvas');out.width=out.height=c.width+40;
  const x=out.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,out.width,out.height);x.drawImage(c,20,20);
  const a=document.createElement('a');a.href=out.toDataURL();a.download='whatsapp-qr.png';a.click();
};
$('bulkbtn').onclick=()=>{
  const cell=v=>`"${(/^[=+\-@]/.test(v)?"'"+v:v).replace(/"/g,'""')}"`;
  const rows=[];let skipped=0;
  $('list').value.split('\n').filter(l=>l.trim()).forEach(l=>{
    const [p,...r]=l.split(','),n=digits(p),name=r.join(',').trim();
    if(n.length<8||n.length>15||n.startsWith('0'))return skipped++;
    rows.push([name,n,build(n,$('msg').value.replaceAll('{name}',()=>name))].map(cell).join(','));
  });
  $('bstatus').textContent=`${rows.length} links created, ${skipped} lines skipped.`;
  if(!rows.length)return;
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeffName,Number,Link\n'+rows.join('\n')],{type:'text/csv'}));a.download='wa-links.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
$('clear').onclick=()=>{hist=[];save();history_()};
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.05});
  document.querySelectorAll('section:not(.hero) .wrap').forEach(el=>{el.classList.add('reveal');io.observe(el)});
}
history_();preview();
const tabs=document.querySelectorAll('[role=tab]');
tabs.forEach(t=>t.onclick=()=>{tabs.forEach(x=>x.setAttribute('aria-selected',x===t));$('imsg').textContent=t.dataset.m;$('itip').textContent=t.dataset.tip});
$('iuse').onclick=()=>{$('msg').value=$('imsg').textContent;$('msg').dispatchEvent(new Event('input'));$('generator').scrollIntoView()};
