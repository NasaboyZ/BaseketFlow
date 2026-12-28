// Reine Layoutvorschau. Der Wechsel zeigt zwei vorbereitete Ansichten.
(() => {
  const el = id => document.getElementById(id);
  const all = query => [...document.querySelectorAll(query)];
  let tour = false;
  function showBasket(two) {
    el('one').hidden = two;
    el('two').hidden = !two;
    el('less').disabled = !two;
    el('more').disabled = two;
    el('qty').textContent = two ? '2' : '1';
    el('count').textContent = two ? '4 Artikel' : '3 Artikel';
    el('answer').textContent = two ? 'Voraussichtlich am Samstag.' : 'Freitag ist möglich.';
    el('reason').textContent = two ? 'Die zweite Flasche fehlt. Mit einer Flasche wäre die Lieferung am Freitag wieder möglich.' : 'Alles ist auf Lager und kann rechtzeitig gepackt werden.';
    el('ticketLabel').textContent = two ? 'Basel · Voraussichtlich' : 'Beispiel · 4051 Basel';
    el('ticketValue').textContent = two ? 'Samstag, 9 bis 11 Uhr' : 'Freitag, 17 bis 19 Uhr';
    el('hint').textContent = two ? 'Vergleiche die Lieferfenster oder nimm die zweite Flasche wieder heraus.' : 'Lege mit dem Plus eine zweite Flasche Milch in den Warenkorb.';
    el('undo').hidden = !two || tour;
    el('demo').classList.toggle('second',two);
    if (tour) showTip(two?1:2);
    else if (document.activeElement?.disabled) el(two?'less':'more').focus({preventScroll:true});
  }
  function showTip(index) {
    tour=index>=0;
    el('walk').hidden=!tour;
    el('guide').setAttribute('aria-expanded',String(tour));
    el('demo').classList.toggle('touring',tour);
    all('.spot').forEach(n=>n.classList.remove('spot'));
    if(!tour)return;
    const [title,copy,focus] = [
      ['Eine Flasche ist schon im Korb.', 'Tippe bei der Milch auf das Plus, um eine zweite hinzuzufügen.', 'more'],
      ['Für Freitag reicht die Milch nicht.', 'Samstag klappt es, wenn der Nachschub rechtzeitig eintrifft. Nimm mit dem Minus die zweite Flasche wieder heraus.', 'less'],
      ['Freitag ist wieder möglich.', 'Mit einer Flasche kann das Lager den ganzen Einkauf rechtzeitig packen.', 'next']
    ][index];
    el('walkTitle').textContent=title;
    el('walkCopy').textContent=copy;
    el('next').hidden=index!==2;
    el('next').textContent='Fertig';
    all('.progress li').forEach((n,i)=>{
      n.classList.toggle('done',i<index);
      if(i===index)n.setAttribute('aria-current','step');else n.removeAttribute('aria-current');
    });
    el(focus).classList.add('spot');
    el(focus).focus({preventScroll:true});
  }
  function close() {
    showTip(-1);
    el('undo').hidden=el('two').hidden;
    el('guide').focus({preventScroll:true});
  }
  el('more').onclick=()=>showBasket(true);
  el('less').onclick=()=>showBasket(false);
  el('undo').onclick=()=>{showBasket(false);el('more').focus({preventScroll:true});};
  el('reset').onclick=()=>{showTip(-1);showBasket(false);};
  el('guide').onclick=el('tourTop').onclick=()=>{
    showTip(-1);showBasket(false);showTip(0);
    el('walk').scrollIntoView({block:'start'});
  };
  el('next').onclick=el('leave').onclick=close;
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tour)close();});
  for (const group of ['.switch','.faq button']) {
    const buttons=all(group);
    buttons.forEach(b=>b.onclick=()=>{
      const expand=b.getAttribute('aria-expanded')==='false';
      buttons.forEach(x=>{
        const on=expand&&x===b, panel=el(x.getAttribute('aria-controls'));
        x.setAttribute('aria-expanded',String(on));
        if(group==='.switch'){panel.hidden=!on;x.closest('.scene').classList.toggle('open',on);}
        else panel.inert=!on;
      });
    });
  }
  const links=all('nav a'), sections=links.map(a=>el(a.hash.slice(1)));
  const cursor=document.querySelector('.cursor');
  let active;
  function position(link) {
    cursor.style.width=link.offsetWidth+'px';
    cursor.style.transform='translateX('+link.offsetLeft+'px)';
  }
  function track() {
    const index=window.scrollY+innerHeight>=document.documentElement.scrollHeight-3?3:
      sections.reduce((v,n,i)=>n.getBoundingClientRect().top<innerHeight*.32?i:v,0);
    el('bar').classList.toggle('paper',sections[0].getBoundingClientRect().top<225);
    if(active===links[index])return;
    active=links[index];
    links.forEach(a=>a===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
    position(active);
  }
  links.forEach(a=>a.addEventListener('pointerenter',()=>position(a)));
  document.querySelector('nav').onpointerleave=()=>position(active);
  window.addEventListener('scroll',track,{passive:true});
  window.addEventListener('resize',()=>{track();position(active);});
  track();
  document.fonts.ready.then(()=>position(active));
})();
