const icons={
 box:'M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5',
 book:'M2 5q5-2.5 10 .5Q17 2.5 22 5v15q-5-2.5-10 .5Q7 17.5 2 20z M12 5.5v15',
 expand:'M9 3H3v6m12-6h6v6M9 21H3v-6m12 6h6v-6',
 shrink:'M3 9h6V3m12 6h-6V3M3 15h6v6m12-6h-6v6',
 file:'M5 3h10l4 4v14H5z M14 3v5h5M9 12h6m-6 4h5',
 layers:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 orbit:'M8 8C4 9 2 10 2 12c0 3 6 5 10 5s10-2 10-5c0-2-2-3-6-4m1-3-2 3 2 3M9 14l3 3-3 3',
 plus:'M5 12h14m-7-7v14',minus:'M5 12h14',
 reset:'M3 8V4h4m10 0h4v4M3 16v4h4m10 0h4v-4 M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 play:'M7 4.7v14.6L19 12Z',pause:'M6.5 5h3v14h-3zm8 0h3v14h-3z',
 replay:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
 sequence:'M2 5h12M2 11h9M2 17h7M15 11l7 5-7 5z',light:'M9 18c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 22h4',
 left:'M20 12H4l7-7m-7 7 7 7',right:'M4 12h16l-7-7m7 7-7 7',external:'M13 4h7v7m-1-6-9 9M10 5H4v15h15v-6'
};
const icon=n=>'<svg viewBox="0 0 24 24" stroke="currentColor" fill="'+(['pause','play'].includes(n)?'currentColor':'none')+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[n]+'"/></svg>';
const $=s=>document.querySelector(s);
document.querySelectorAll('[data-i]').forEach(x=>x.outerHTML=icon(x.dataset.i));
function drawing(k){
 const screw=(short)=>'<g transform="rotate(-23 32 20)"><path fill="#d4dce3" d="M10 17h'+(short?35:45)+'l4 3-4 3H10Z"/><ellipse cx="10" cy="20" rx="3.8" ry="8" fill="#f1f5f8"/><path d="M10 17l1 2v3l-1 1-1-2v-3z M'+(short?15:28)+' 17'+Array.from({length:short?9:7},()=>'l-2 6m'+(short?'5':'6')+' -6').join('')+'"/></g>';
 const panels={
 long:screw(false),tight:screw(false),short:screw(true),
 key:'<path fill="#d4dce3" d="M9 16q-3 0-3 4v10h5v-9l45-8-1-5z"/><path d="M6 29l5 1m42-20 1 3"/>',
 grip:'<g transform="rotate(-21 32 20)"><rect x="4" y="14" width="56" height="12" rx="4" fill="#e8edf2"/><path d="M5 20h54M10 16h6v4h-6zm10 0h6v4h-6zm10 0h6v4h-6zm10 0h6v4h-6zm10 0h5v4h-5z"/></g>',
 pin:'<g transform="rotate(-24 32 20)"><rect x="12" y="14" width="40" height="12" rx="5" fill="#eed2a9"/><ellipse cx="16" cy="20" rx="4" ry="5.5"/><path d="M20 18h30m-30 4h30"/></g>',
 side:'<path fill="#f6debb" d="m10 34 5-30h19l2 15h10l4 15h-4l-3-12H16l-2 12ZM18 7l-2 12h16L31 7Z" fill-rule="evenodd"/>',
 low:'<path fill="#f6debb" d="M6 21 52 6l5 2v8L11 32l-5-3z"/><path d="m6 21 5 3L57 8m-46 16v8m17-10 13-5v3l-13 5z"/>',
 high:'<path fill="#f6debb" d="M6 21 52 6l5 2v8L11 32l-5-3z"/><path d="m6 21 5 3L57 8m-46 16v8m17-17 2 .5"/>',
 step:'<path fill="#f6debb" d="M5 21l5-2-3-2L48 6l4 3 4-1 6 6v4L16 32 5 25z"/><path d="m5 21 11 7 46-14m-46 14v4"/>',
 top:'<path fill="#f6debb" d="m3 18 38-12 19 10v5L21 34 3 23z"/><path d="m3 18 18 11 39-13M21 29v5"/><path d="M26 18l9-3q5 0 2 3l-9 3q-6 0-2-3Z" fill="white"/>',
 hands:'<path d="M9 30h46v5H9zm9-24v18m-6-6 6 6 6-6M46 6v18m-6-6 6 6 6-6" stroke="#0757c2" stroke-width="2.8"/>'
 };
 return '<svg aria-hidden="true" viewBox="0 0 64 40" fill="none" stroke="#455260" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">'+panels[k==='withPin'?'step':k]+'</svg>';
}
