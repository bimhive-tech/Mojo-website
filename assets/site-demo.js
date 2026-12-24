// The same four wall runs drive the plan and axonometric views. All distances in mm.
(() => {
  const model = document.querySelector('#house');
  const view = document.querySelector('#projection');
  const undo = document.querySelector('#undo');
  const requests = [...document.querySelectorAll('[data-step]')];
  const reports = [
    'Linked CAD · 6,000 × 4,000 mm',
    '“Wall!” × 4. Built from the A-WALL layer.',
    '“Door!” One door and two windows in place.',
    '“Found one!” The column cuts into the east wall.'
  ];
  let step = 1, plan = false;
  const slider = document.querySelector('#height');
  const heightLabel = document.querySelector('.height output');
  let height = Number(slider.value);
  function point(x,y,z=0) {
    return plan ? [70+x*.08,43+y*.08] : [262+(x-y)*.048,149+(x+y)*.023-z*.038];
  }
  function face(points,fill,stroke='#142d47') {
    return '<polygon points="'+points.join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-linejoin="round"/>';
  }
  const wall = ['#fffbec','#f0d39a','#a98051'];
  const jamb = ['#ffc353','#ef9f33','#c46a19'];
  const glass = ['#9ddff6','#689dbd','#39617f'];
  function block(x,y,z,w,d,h,palette) {
    const a = point(x,y,z+h), b = point(x+w,y,z+h);
    const c = point(x+w,y+d,z+h), e = point(x,y+d,z+h);
    const base = point(x+w,y+d,z);
    return face([a,b,c,e],palette[0]) + (plan ? '' :
      face([b,c,base,point(x+w,y,z)],palette[2]) +
      face([c,e,point(x,y+d,z),base],palette[1]));
  }
  function dimension(a,b,offset,label) {
    const length = Math.hypot(b[0]-a[0], b[1]-a[1]);
    const angle = Math.atan2(b[1]-a[1], b[0]-a[0]) * 180 / Math.PI;
    const end = offset+Math.sign(offset)*6;
    return '<g transform="translate('+a+') rotate('+angle+')" stroke="#b3c8dc">'+
      '<path d="M0 6V'+end+' M'+length+' 6V'+end+' M-6 '+offset+'h'+(length+12)+'" />'+
      '<text x="'+length/2+'" y="'+(offset+5)+'" text-anchor="middle" stroke-width="7" stroke="#102747" paint-order="stroke" fill="#e8f3ff" font-family="Type, monospace" font-size="15">'+label+'</text></g>';
  }
  function draw() {
    let svg = face([point(0,0),point(6000,0),point(6000,4000),point(0,4000)],'#234971','#e0ecfa');
    if(step) {
      for(let y=200;y<3800;y+=300) {
        svg += face([point(200,y),point(5800,y),point(5800,y+300),point(200,y+300)],'#395d7d','#2e4e6d');
      }
    }
    for (const [x,y,w,d] of [[0,0,6000,200],[0,200,200,3600],[5800,200,200,3600],[0,3800,6000,200]]) {
      if (!step) {
        svg += face([point(x,y),point(x+w,y),point(x+w,y+d),point(x,y+d)],'none','#e6f1ff');
      } else if (x === 0 && y !== 3800) {
        svg += block(x,y,0,w,d,height,wall);
      }
    }
    if (step) {
      // A table and two chairs, placed before the near walls in painter's order.
      svg += block(1800,1400,0,500,500,450,jamb);
      svg += block(1800,1400,450,80,500,430,jamb);
      svg += block(2500,1200,0,1000,900,760,wall);
      svg += block(3700,1400,0,500,500,450,jamb);
      svg += block(4120,1400,450,80,500,430,jamb);
    }
    if (step === 1) {
      svg += block(5800,200,0,200,3600,height,wall);
      svg += block(0,3800,0,6000,200,height,wall);
    }
    if (step >= 2) {
      function opening(x,y,length,east,door=false) {
        const sill = door ? 0 : 900;
        function panel(start,width,z,h,material) {
          return east ? block(x,y+start,z,200,width,h,material) : block(x+start,y,z,width,200,h,material);
        }
        if (!plan) {
          if (sill) svg += panel(0,length,0,sill,wall);
          svg += panel(0,length,2150,height-2150,wall);
        }
        svg += panel(0,length,sill,2150-sill,door ? jamb : glass);
        if (!door) {
          const a = east ? point(x+200,y+length/2,sill) : point(x+length/2,y+200,sill);
          const b = east ? point(x+200,y+length/2,2150) : point(x+length/2,y+200,2150);
          if (!plan) svg += '<path d="M'+a+'L'+b+'" stroke="#fff7d5" stroke-width="3"/>';
        } else if (!plan) {
          const [px,py] = point(x+length-160,y+200,960);
          svg += '<circle cx="'+px+'" cy="'+py+'" r="3" fill="#332013"/>';
        }
        if (plan && door) {
          const [px,py] = point(x,y);
          svg += '<path d="M'+px+' '+py+'v-72a72 72 0 0 1 72 72" stroke="#fff2bf" fill="none"/>';
        }
      }
      svg += block(5800,200,0,200,900,height,wall);
      opening(5800,1100,1500,true);
      svg += block(5800,2600,0,200,1200,height,wall);
      svg += block(0,3800,0,800,200,height,wall);
      opening(800,3800,900,false,true);
      svg += block(1700,3800,0,1500,200,height,wall);
      opening(3200,3800,1500,false);
      svg += block(4700,3800,0,1300,200,height,wall);
    }
    if (step === 3) {
      svg += block(5740,3000,0,410,410,3150,['#ffd8c7','#ff6354','#c82d34']);
      const [x,y] = point(5945,3205,3100);
      svg += '<circle cx="'+x+'" cy="'+y+'" r="24" stroke="#ff796a" stroke-width="2" fill="none"/>';
    }
    svg += dimension(point(0,4000),point(6000,4000),30,'6,000');
    svg += plan ? dimension(point(0,0),point(0,4000),30,'4,000') :
      dimension(point(6000,4000),point(6000,0),30,'4,000');
    slider.disabled = !step || plan;
    heightLabel.textContent = height.toLocaleString('en-US') + ' mm';
    model.innerHTML = '<g>'+svg+'</g>';
    model.setAttribute('aria-label',(plan ? 'Floor plan. ' : 'Axonometric view. ')+reports[step]);
    document.querySelector('#report').textContent = reports[step];
    const move = ['read','trowel','carry','point'][step];
    document.querySelector('#worker').src = 'img/mojo/'+move+'.webp';
    undo.textContent = step ? 'Undo' : 'Build walls';
    view.textContent = plan ? '3D view' : 'Floor plan';
    view.setAttribute('aria-pressed',String(plan));
    requests.forEach(b => b.setAttribute('aria-pressed',String(+b.dataset.step === step)));
  }
  slider.oninput = () => { height = Number(slider.value); draw(); };
  requests.forEach(b => b.onclick = () => { step = +b.dataset.step; draw(); });
  undo.onclick = () => { step = step ? step-1 : 1; draw(); };
  view.onclick = () => { plan = !plan; draw(); };
  draw();
})();


// Yearbook portraits use Mojo's actual Revit animations.
(() => {
  const pages = [...document.querySelectorAll('.switch button')];
  const habits = [...document.querySelectorAll('.habits button')];
  const grab = document.querySelector('#grab');
  const portrait = grab.querySelector('img');
  const quote = document.querySelector('#quote');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let drag, timer, flight;
  function pose(move, caption) {
    portrait.alt = 'Mojo';
    portrait.src = 'img/mojo/'+move+'.webp';
    quote.textContent = caption;
    habits.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.move===move)));
  }
  function reset() {
    clearTimeout(timer);
    if(flight) flight.cancel();
    drag = null;
    grab.style.transform = '';
  }
  function open(tab) {
    reset();
    for(const button of pages) {
      const page = document.getElementById(button.getAttribute('aria-controls'));
      page.hidden = button !== tab;
      button.setAttribute('aria-pressed',String(tab===button));
    }
    if(tab===pages[0]) pose('hero_grad','“Please don’t pick me up.”');
    if(tab===pages[1]) pose('read','“A B+? In warnings?”');
    if(tab===pages[2]) habits[0].click();
  }
  pages.forEach(b=>b.onclick=()=>open(b));
  habits.forEach((b,i)=>b.onclick=()=>{
    reset();
    pose(b.dataset.move,['“Knock, knock.”','“Still thinking.”','“Wall!”','“That’s me done.”'][i]);
  });
  function lift() {
    reset();
    pose('sulk','“You picked me up.”');
  }
  function drop(x,y) {
    drag=null;
    grab.style.transform='';
    if(reduced.matches) {pose('hips','“Really?”');return}
    const h = grab.clientHeight;
    const start = 'translate('+x+'px,'+y+'px)';
    flight=grab.animate([
      {transform:start+' rotate(8deg)'},
      {transform:'translate('+x*.6+'px,'+Math.min(-h*.25,y-h*.1)+'px) rotate(95deg)',offset:.29},
      {transform:'translateY(7%) rotate(358deg) scale(1.1,.8)',offset:.78},
      {transform:'rotate(360deg)'}
    ],{duration:580,easing:'ease-in'});
    flight.onfinish=()=>{
      pose('dizzy','“How many floors was that?”');
      timer=setTimeout(()=>pose('hips','“I did ask nicely.”'),1850);
    };
  }
  grab.onpointerdown=e=>{
    if(e.button!==0)return;
    lift();
    drag={x:e.clientX,y:e.clientY,dx:0,dy:0};
    grab.setPointerCapture(e.pointerId);
  };
  grab.onpointermove=e=>{
    if(!drag)return;
    const max=grab.clientWidth*.31;
    drag.dx=Math.max(-max,Math.min(max,e.clientX-drag.x));
    drag.dy=Math.max(-max*1.9,Math.min(max,e.clientY-drag.y));
    grab.style.transform='translate('+drag.dx+'px,'+drag.dy+'px) rotate(8deg)';
  };
  grab.onlostpointercapture=()=>{if(drag)drop(drag.dx,drag.dy)};
  grab.onclick=e=>{if(e.detail===0){lift();drop(0,-35)}};
  // Keep the graduate's original bookmarks useful.
  function bookmark() {
    const target = location.hash.slice(1);
    const tab = pages.find(b=>b.getAttribute('aria-controls')===target);
    if (tab) {
      open(tab);
      document.querySelector('#yearbook').scrollIntoView();
    }
    if(target==='site') document.querySelector('#site').open=true;
    if(target==='day') document.querySelector('#work').scrollIntoView();
    if(target==='oath') document.querySelector('#faq').scrollIntoView();
  }
  window.addEventListener('hashchange',bookmark);
  bookmark();
})();
