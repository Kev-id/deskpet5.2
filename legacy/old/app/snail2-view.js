"use strict";
(()=>{const q=i=>document.getElementById(i);let shown=null;
pet2.onOrigin(o=>q('w').setAttribute('transform',`translate(${-o.x} ${-o.y})`));
pet2.onPose(s=>{if(!s){if(shown!==false){q('w').style.display='none';shown=false;}return;}if(shown!==true){q('w').style.display='';shown=true;}
q('a1').setAttribute('transform',s.tf);q('a1').innerHTML=s.h;if(s.sh||q('sd').firstChild)q('sd').innerHTML=s.sh;});
pet2.ready();
let b=null;
addEventListener('mousedown',e=>{if(b||e.button===1)return;b=e.button===2||e.ctrlKey?'R':'L';pet2.btn('down',b);});
addEventListener('mouseup',()=>{if(b){b=null;pet2.btn('up');}});
addEventListener('mousemove',e=>{if(!(e.buttons&3)){b=null;pet2.btn('none');}});
addEventListener('contextmenu',e=>e.preventDefault());
})();
