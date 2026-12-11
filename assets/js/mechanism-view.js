/* Offline, declarative teaching diagrams. No system calls, storage or network. */
(() => {
  'use strict';
  const NS='http://www.w3.org/2000/svg';
  function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  function svg(tag,attrs,text){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(text!=null)e.textContent=text;return e;}
  function mount(root, model){
    const key=root.dataset.mechanism,figure=el('figure','mx'),caption=el('figcaption','mx-caption'),head=el('strong','mx-title',model.title);
    caption.append(el('span','mx-kicker','机制实验室  /  '+key.slice(2)),head,el('span','mx-analogy',model.analogy));figure.append(caption);
    const challenge=el('p','mx-question',model.question);figure.append(challenge);
    const actions=el('div','mx-actions');actions.setAttribute('role','group');actions.setAttribute('aria-label','选择实验条件');
    const buttons=model.choices.map((choice,i)=>{const b=el('button','mx-choice',choice.label);b.type='button';b.dataset.choice=i;b.addEventListener('click',()=>select(i));actions.append(b);return b;});figure.append(actions);
    const board=el('div','mx-board');figure.append(board);
    const feedback=el('div','mx-feedback');feedback.dataset.feedback='';feedback.setAttribute('aria-live','polite');feedback.setAttribute('aria-atomic','true');figure.append(feedback);
    const foot=el('div','mx-foot'),reset=el('button','mx-reset','重新预测');reset.dataset.reset='';reset.type='button';reset.addEventListener('click',()=>select(-1));foot.append(reset,el('small','mx-source','教学示意，不操作真实系统。依据：'+model.source));figure.append(foot);
    const details=el('details','mx-static'),summary=el('summary','', '查看文字版');details.append(summary,...Array.from(root.childNodes));figure.append(details);
    let selected=-1, layout='';
    function draw(){
      const narrow=board.clientWidth<560, n=model.nodes.length, w=narrow?340:760,h=narrow?64*n+24:184,step=narrow?64:(w-104)/(n-1),center=i=>narrow?[154,44+i*step]:[52+i*step,99];
      const graph=svg('svg',{viewBox:`0 0 ${w} ${h}`,role:'img','aria-label':selected<0?'未选择条件：可选机制路径':model.choices[selected].label+'：'+model.choices[selected].path.map(i=>model.nodes[i]).join(' → ')});
      const defs=svg('defs',{});for(const state of ['off','on']){const marker=svg('marker',{id:`mx-${key}-${state}`,viewBox:'0 0 8 8',refX:'7',refY:'4',markerWidth:'6',markerHeight:'6',orient:'auto'});marker.append(svg('path',{d:'M0 0 L8 4 L0 8 Z',class:`mx-tip-${state}`}));defs.append(marker);}graph.append(defs);
      const path=selected<0?[]:model.choices[selected].path;
      const chosen=new Set(path.slice(1).map((b,i)=>`${path[i]}-${b}`));
      const lines=model.edges.map(([a,b],i)=>{const [ax,ay]=center(a),[bx,by]=center(b),k=`${a}-${b}`,dir=Math.sign(b-a),span=Math.abs(b-a);let d;
        if(span===1&&dir===1)d=narrow?`M${ax} ${ay+17} L${bx} ${by-19}`:`M${ax+46} ${ay} L${bx-48} ${by}`;
        else if(narrow){const side=dir>=0?1:-1,offset=side*87,bend=ax+side*(111+8*(i%4)),entry=by+4*((i%3)-1);d=`M${ax+offset} ${ay} C${bend} ${ay}, ${bend} ${entry}, ${bx+offset} ${entry}`;}
        else {const up=dir>=0?-1:1,yy=ay+up*(51+5*(i%4)),offset=4*(i%3);d=`M${ax+offset} ${ay+up*19} C${ax+offset} ${yy}, ${bx-offset} ${yy}, ${bx-offset} ${by+up*20}`;}
        const active=chosen.has(k);return svg('path',{d,'data-edge':k,'data-active':active,class:'mx-edge','marker-end':`url(#mx-${key}-${active?'on':'off'})`});});
      lines.sort((a,b)=>Number(a.dataset.active==='true')-Number(b.dataset.active==='true')).forEach(l=>graph.append(l));
      model.nodes.forEach((name,i)=>{const [x,y]=center(i),g=svg('g',{class:'mx-node','data-node':i,'data-active':path.includes(i)}),rw=narrow?86:46;g.append(svg('rect',{x:x-rw,y:y-17,width:rw*2,height:34,rx:9}));const text=svg('text',{x,y:y+1,'text-anchor':'middle','dominant-baseline':'middle',class:'mx-node-text'},name);if(!narrow&&Array.from(name).length>6){text.setAttribute('textLength','80');text.setAttribute('lengthAdjust','spacingAndGlyphs');}g.append(text);graph.append(g);});board.replaceChildren(graph);
      layout=narrow?'n':'w';
    }
    function select(i){selected=i;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));draw();const c=model.choices[i];feedback.dataset.state=c?(c.stop?'stop':'run'):'neutral';feedback.replaceChildren();if(!c){feedback.append(el('strong','','先预测，再点一种条件'),el('p','','箭头表示可能的关系。选中条件后，只有本次经过的节点与连线会高亮。'));return;}
      feedback.append(el('strong','mx-result',c.result),el('p','mx-path','本次路线：'+c.path.map(k=>model.nodes[k]).join(' → ')),el('p','',c.why),el('p','mx-evidence','怎么确认：'+c.evidence));}
    root.append(figure);select(-1);if(typeof ResizeObserver==='function')new ResizeObserver(()=>{if((board.clientWidth<560?'n':'w')!==layout)draw();}).observe(board);
  }
  document.querySelectorAll('[data-mechanism]').forEach(root=>{const model=globalThis.DSH_MECHANISMS?.[root.dataset.mechanism];if(model)mount(root,model);});
})();
