document.getElementById('site-header').innerHTML=`<nav class="wrap"><a class="logo" href="/">WA Me Chat</a><button type="button" id="menu" aria-expanded="false" aria-controls="links">Menu</button><div id="links"><a href="/#generator">Generator</a><a href="/#qr">QR code</a><a href="/#bulk">Bulk links</a><a href="/#button">Button</a><a href="/#faq">FAQ</a></div></nav>`;
{const b=document.getElementById('menu'),l=document.getElementById('links');
b.onclick=()=>b.setAttribute('aria-expanded',l.classList.toggle('open'));
l.onclick=()=>{l.classList.remove('open');b.setAttribute('aria-expanded',false)};}
