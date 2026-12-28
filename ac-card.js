/* AC Card — futuristic animated, controllable air conditioner card (made for Samsung climates: SmartThings or LocalThings) */
const ACC_VERSION = "0.2.1";
(()=>{ if(!document.getElementById('apc-font')){ const l=document.createElement('link'); l.id='apc-font'; l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700;900&family=Rajdhani:wght@500;700&display=swap'; document.head.appendChild(l); } })();
const ACC_T = {
  it:{off:'Spento',cool:'Raffresca',heat:'Riscalda',dry:'Deumidifica',fan_only:'Ventilazione',auto:'Auto',heat_cool:'Auto',
      room:'Stanza',hum:'Umidità',fan:'Ventola',power:'Potenza',energy:'Energia',set:'Impostata',swing:'Alette',
      fans:{auto:'Auto',low:'Bassa',medium:'Media',high:'Alta',turbo:'Turbo'},
      presets:{none:'',sleep:'Sleep',quiet:'Silenzioso',smart:'Smart',boost:'Boost',speed:'Veloce',nano:'Nano',nanosleep:'Nano notte',wind_free:'WindFree',wind_free_sleep:'WindFree Sleep'},
      none:'Nessuna',mfan:'Velocità ventola',mswing:'Movimento alette',mpreset:'Modalità speciali',fanb:'Vent.',pnone:'Speciali',pshort:{none:'WF',sleep:'Sleep',quiet:'Silenz.',smart:'Smart',boost:'Boost',speed:'Veloce',nano:'Nano',nanosleep:'Nano nt.',wind_free:'WF',wind_free_sleep:'WF Sleep'},
      sw:{off:'Ferme',both:'Tutte',vertical:'Su/giù',horizontal:'Dx/sx'}, reach:'Raggiunge',ok:'Temperatura raggiunta',standby:'In standby',
      short:{cool:'Freddo',heat:'Caldo',dry:'Deumid.',fan_only:'Vento',auto:'Auto',heat_cool:'Auto'}},
  en:{off:'Off',cool:'Cooling',heat:'Heating',dry:'Dry',fan_only:'Fan',auto:'Auto',heat_cool:'Auto',
      room:'Room',hum:'Humidity',fan:'Fan',power:'Power',energy:'Energy',set:'Target',swing:'Swing',
      fans:{auto:'Auto',low:'Low',medium:'Medium',high:'High',turbo:'Turbo'},
      presets:{none:'',sleep:'Sleep',quiet:'Quiet',smart:'Smart',boost:'Boost',speed:'Boost',nano:'Nano',nanosleep:'Nano sleep',wind_free:'WindFree',wind_free_sleep:'WindFree Sleep'},
      none:'None',mfan:'Fan speed',mswing:'Swing',mpreset:'Special modes',fanb:'Fan',pnone:'Presets',pshort:{none:'WF',sleep:'Sleep',quiet:'Quiet',smart:'Smart',boost:'Boost',speed:'Boost',nano:'Nano',nanosleep:'Nano sl.',wind_free:'WF',wind_free_sleep:'WF Sleep'},
      sw:{off:'Fixed',both:'Both',vertical:'Up/down',horizontal:'Left/right'}, reach:'Heading to',ok:'Target reached',standby:'Standby',
      short:{cool:'Cool',heat:'Heat',dry:'Dry',fan_only:'Fan',auto:'Auto',heat_cool:'Auto'}}
};
const ACC_COL = {off:'#5b7a99',cool:'#00E5FF',heat:'#FF5E3A',dry:'#3DFFC2',fan_only:'#C77DFF',auto:'#39FF88',heat_cool:'#39FF88'};
const ACC_ICON = {cool:'❄',heat:'🔥',dry:'💧',fan_only:'🌀',auto:'A'};
/* preset label: known name from the table, otherwise the raw name cleaned up (eco_mode -> Eco mode) */
const ACC_ESC = s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ACC_OWN = (tab,v)=>Object.prototype.hasOwnProperty.call(tab,v);
const ACC_PL = (tab,v)=>{ if(ACC_OWN(tab,v)) return tab[v]; const s=String(v).replace(/[_-]+/g,' ').trim(); return ACC_ESC(s.charAt(0).toUpperCase()+s.slice(1)); };
const ACC_WF = ['wind_free','wind_free_sleep'];

class AcCard extends HTMLElement {
  setConfig(c){
    if(!c||!c.entity) throw new Error('entity is required');
    this.c=Object.assign({lang:'it'},c);
    if(!this.shadowRoot){ this.attachShadow({mode:'open'}); this.shadowRoot.addEventListener('click',e=>this._click(e)); }
    this._k=null;
  }
  /* height follows the button rows (1, 2 or 3 depending on width): measured when rendered, else a safe guess */
  getCardSize(){ const c=this.shadowRoot&&this.shadowRoot.querySelector('ha-card'), h=c?c.offsetHeight:0; return h?Math.max(4,Math.ceil(h/50)):7; }
  getGridOptions(){ return {columns:12, rows:'auto', min_rows:4}; }
  _svc(service,data){ const [d,s]=service.split('.'); this._h.callService(d,s,Object.assign({entity_id:this.c.entity},data)); }
  _click(e){
    const b=e.target.closest('[data-a]'); const st=this._h&&this._h.states[this.c.entity]; if(!st) return;
    if(!b){ if(e.target.closest('.art,.nm')){ const ev=new Event('hass-more-info',{bubbles:true,composed:true}); ev.detail={entityId:this.c.entity}; this.dispatchEvent(ev); } return; }
    e.stopPropagation(); const a=b.dataset.a, v=b.dataset.v, A=st.attributes;
    if(a==='power') this._svc(st.state==='off'?'climate.turn_on':'climate.turn_off',{});
    else if(a==='mode') this._svc('climate.set_hvac_mode',{hvac_mode:v});
    else if(a==='fan'||a==='swing'||a==='wf'){ const m=a==='wf'?'preset':a; this._menu=this._menu===m?null:m; this._k=null; this.hass=this._h; }
    else if(a==='close'){ this._menu=null; this._k=null; this.hass=this._h; }
    else if(a==='pick'){ const m=this._menu; if(m==='fan') this._svc('climate.set_fan_mode',{fan_mode:v}); else if(m==='swing') this._svc('climate.set_swing_mode',{swing_mode:v}); else if(m==='preset') this._svc('climate.set_preset_mode',{preset_mode:v}); this._menu=null; this._k=null; this.hass=this._h; }
    else if(a==='t'){
      const step=A.target_temp_step||(this.c.step||1); let t=(this._pt!=null?this._pt:A.temperature)+(v==='+'?step:-step);
      t=Math.max(A.min_temp||16,Math.min(A.max_temp||30,t)); this._pt=t; this._k=null; this.hass=this._h;
      clearTimeout(this._tt); this._tt=setTimeout(()=>{ this._svc('climate.set_temperature',{temperature:this._pt}); setTimeout(()=>{this._pt=null;},4000); },900);
    }
  }
  set hass(h){
    this._h=h; const c=this.c, T=ACC_T[c.lang]||ACC_T.it, st=h.states[c.entity]; if(!st) return;
    const A=st.attributes, mode=st.state, on=!['off','unavailable','unknown'].includes(mode), sv=e=>(e&&h.states[e]?h.states[e].state:'');
    const col=on?(ACC_COL[mode]||'#00E5FF'):ACC_COL.off;
    const tgt=this._pt!=null?this._pt:A.temperature, cur=A.current_temperature, hum=sv(c.humidity), pw=parseFloat(sv(c.power)), en=parseFloat(sv(c.energy));
    const fan=A.fan_mode||'auto', swing=A.swing_mode||'off', pre=A.preset_mode||'none', wf=ACC_WF.includes(pre), hasWF=(A.preset_modes||[]).some(p=>ACC_WF.includes(p));
    const name=ACC_ESC(c.name||A.friendly_name||c.entity), E=ACC_ESC;
    const k=[mode,tgt,cur,hum,pw,en,fan,swing,pre,(A.preset_modes||[]).join(','),(A.hvac_modes||[]).join(','),(A.fan_modes||[]).join(','),(A.swing_modes||[]).join(','),name,this._menu].join('|'); if(k===this._k) return; this._k=k;
    const nf=(x,d)=>Number(x).toLocaleString(c.lang==='en'?'en-GB':'it-IT',{minimumFractionDigits:d,maximumFractionDigits:d});
    let sub=T.standby; if(on&&cur!=null&&tgt!=null){ const diff=(mode==='heat'?tgt-cur:mode==='cool'?cur-tgt:0); sub=diff>0.4?`${T.reach} ${E(tgt)}° · ${T.room.toLowerCase()} ${E(cur)}°`:(mode==='cool'||mode==='heat'?T.ok:(T[mode]||E(mode))); }
    if(on&&pre!=='none'&&ACC_PL(T.presets,pre)) sub+=` · ${ACC_PL(T.presets,pre)}`;
    const chips=[[T.room,cur!=null?E(cur)+'°C':'—'],[T.hum,hum&&!isNaN(parseFloat(hum))?E(hum)+'%':'—'],[T.fan,T.fans[fan]||E(fan)],[T.swing,T.sw[swing]||E(swing)]];
    if(c.power) chips.push([T.power,isNaN(pw)?'—':Math.round(pw)+' W']);
    if(c.energy) chips.push([T.energy,isNaN(en)?'—':nf(en,1)+' kWh']);
    const modes=(A.hvac_modes||[]).filter(m=>m!=='off');
    const bar=modes.map(m=>[mode===m?' on':'','mode',m,ACC_ICON[m]||'•',T.short[m]||E(m)]);
    bar.push([' x','fan',null,'🌀',`${T.fanb} ${T.fans[fan]||E(fan)}`]);
    if((A.preset_modes||[]).length) bar.push([' x'+(pre!=='none'?' on':''),'wf',null,hasWF?'🍃':'✦',pre==='none'?(hasWF?T.pshort.none:T.pnone):(ACC_OWN(T.pshort,pre)?T.pshort[pre]:ACC_PL({},pre).split(' ')[0])]);
    bar.push([' x','swing',null,'↕',T.sw[swing]||E(swing)]);
    const spd={low:3.2,medium:2.2,high:1.5,turbo:.9,auto:2}[fan]||2;
    this.shadowRoot.innerHTML=`<style>
      :host{--c:${col};display:block;height:100%}
      ha-card{display:block;position:relative;box-sizing:border-box;height:100%;padding:14px 16px 20px;color:#dff8ff;overflow:hidden;border-radius:18px;font-family:Rajdhani,Inter,sans-serif;
        background:radial-gradient(120% 90% at 0% 0%,${col}22 0%,transparent 55%),linear-gradient(160deg,#060d1f,#0a1530 60%,#050a18);
        border:1px solid ${col}66;box-shadow:0 0 22px ${on?col+'44':'#0000'},inset 0 0 30px ${col}14}
      ha-card::before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(0deg,#ffffff06 0 1px,transparent 1px 18px),repeating-linear-gradient(90deg,#ffffff06 0 1px,transparent 1px 18px);pointer-events:none}
      ha-card::after{content:'';position:absolute;left:0;right:0;height:40%;top:-40%;background:linear-gradient(180deg,transparent,${col}14,transparent);animation:scan ${on?3:7}s linear infinite;pointer-events:none}
      .cn{position:absolute;width:14px;height:14px;border:2px solid var(--c);filter:drop-shadow(0 0 4px var(--c))} .c1{top:6px;left:6px;border-right:0;border-bottom:0}.c2{top:6px;right:6px;border-left:0;border-bottom:0}.c3{bottom:6px;left:6px;border-right:0;border-top:0}.c4{bottom:6px;right:6px;border-left:0;border-top:0}
      .top{display:flex;gap:12px;align-items:center;position:relative;z-index:1}
      .art{flex:0 0 38%;max-width:190px;cursor:pointer} .art svg{width:100%;height:auto;display:block}
      .info{flex:1;min-width:0}
      .nm{font:600 11px Orbitron,monospace;letter-spacing:2px;text-transform:uppercase;opacity:.7;display:flex;align-items:center;gap:6px;cursor:pointer}
      .nm i{width:7px;height:7px;border-radius:50%;background:var(--c);box-shadow:0 0 8px var(--c);${on?'animation:bl 1.2s infinite':''}}
      .ph{font:900 22px/1.05 Orbitron,monospace;text-transform:uppercase;color:var(--c);text-shadow:0 0 6px var(--c),0 0 18px ${col}aa;margin:4px 0 2px}
      .sub{font-size:13px;color:#bfefff;opacity:.85;min-height:15px}
      .tset{display:flex;align-items:center;gap:10px;margin:8px 0 6px}
      .tv{font:900 40px/1 Orbitron,monospace;color:#fff;text-shadow:0 0 12px ${col};min-width:92px;text-align:center}.tv small{font-size:16px;opacity:.7}
      .bt{all:unset;cursor:pointer;width:34px;height:34px;border-radius:50%;border:1.5px solid var(--c);color:var(--c);font:700 20px/31px Orbitron,monospace;text-align:center;box-shadow:0 0 10px ${col}55,inset 0 0 10px ${col}22;transition:transform .1s}
      .bt:active{transform:scale(.9)} .pw{margin-left:auto;font-size:16px}
      .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(80px,1fr));gap:5px;margin-top:4px}
      .ch{background:#ffffff08;border:1px solid ${col}33;border-left:2px solid var(--c);border-radius:4px;padding:3px 7px;line-height:1.15}
      .ch small{display:block;font:500 7.5px Orbitron,monospace;letter-spacing:1px;text-transform:uppercase;color:var(--c);opacity:.85}
      .ch b{font:700 15px Rajdhani,sans-serif;color:#fff}
      .bar{display:flex;gap:6px;margin-top:12px;position:relative;z-index:1;flex-wrap:wrap;container-type:inline-size}
      .m{all:unset;cursor:pointer;flex:1;min-width:0;text-align:center;padding:7px 4px;border-radius:8px;border:1px solid #ffffff22;background:#ffffff08;font:600 9px Orbitron,monospace;letter-spacing:.5px;text-transform:uppercase;color:#9fb6cc;overflow:hidden;white-space:nowrap;text-overflow:clip}
      .m span{display:block;font-size:16px;margin-bottom:2px}
      .m b{display:block;font-weight:inherit;overflow:hidden;white-space:nowrap;font-size:max(6px,min(9px,calc((100cqw / var(--q,var(--b)) - 14px) / var(--n) / .8)))}
      @container (max-width:640px){.m{flex:1 0 calc(25% - 15px)}.m b{--q:4}}
      @container (max-width:340px){.m{flex:1 0 calc(33% - 15px)}.m b{--q:3}}
      .m.on{color:${col};border-color:${col};background:${col}1f;box-shadow:0 0 12px ${col}55}
      .m.x{padding:7px 4px}
      .mn{position:absolute;inset:0;z-index:5;background:#020814e6;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;flex-direction:column;justify-content:center;padding:18px 20px;animation:mi .18s ease-out}
      .mn h4{margin:0 0 12px;font:700 13px Orbitron,monospace;letter-spacing:2px;text-transform:uppercase;color:var(--c);text-shadow:0 0 8px var(--c);display:flex;align-items:center}
      .mn h4 button{all:unset;cursor:pointer;margin-left:auto;width:30px;height:30px;border-radius:50%;border:1.5px solid var(--c);text-align:center;line-height:28px;font-size:15px;color:var(--c)}
      .og{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}
      .o{all:unset;cursor:pointer;text-align:center;padding:12px 6px;border-radius:10px;border:1px solid #ffffff2a;background:#ffffff0a;font:700 12px Orbitron,monospace;letter-spacing:.5px;text-transform:uppercase;color:#cfe6f5}
      .o.on{color:#020814;background:var(--c);border-color:var(--c);box-shadow:0 0 14px var(--c)}
      @keyframes mi{from{opacity:0;transform:scale(.97)}to{opacity:1;transform:none}}
      @keyframes scan{to{top:110%}} @keyframes bl{50%{opacity:.3}}
      @keyframes fall{0%{transform:translate(0,0);opacity:0}15%{opacity:1}100%{transform:translate(var(--dx),78px);opacity:0}}
      @keyframes sw{0%,100%{transform:translateY(0) scaleY(1)}50%{transform:translateY(4px) scaleY(2.2)}} @keyframes gl{50%{opacity:.35}}
      .p{animation:fall ${spd}s linear infinite;opacity:0} .lv{transform-origin:80px 47px;${on&&swing!=='off'?'animation:sw 3s ease-in-out infinite':on?'transform:translateY(2px) scaleY(1.6)':''}} .led{animation:gl 1.4s infinite}
    </style><ha-card><span class="cn c1"></span><span class="cn c2"></span><span class="cn c3"></span><span class="cn c4"></span>
      <div class="top"><div class="art">${this.unit(on,mode,col,tgt,wf)}</div>
      <div class="info"><div class="nm"><i></i>${name}</div><div class="ph">${T[mode]||E(mode)}</div><div class="sub">${sub}</div>
        <div class="tset"><button class="bt" data-a="t" data-v="-">−</button><div class="tv">${tgt!=null?nf(tgt,Number.isInteger(tgt)?0:1):'--'}<small>°C</small></div><button class="bt" data-a="t" data-v="+">+</button><button class="bt pw" data-a="power" title="On/Off">⏻</button></div>
        <div class="grid">${chips.map(([l,v])=>`<div class="ch"><small>${l}</small><b>${v}</b></div>`).join('')}</div></div></div>
      <div class="bar" style="--b:${bar.length}">${bar.map(([cl,a,v,ic,l])=>`<button class="m${cl}" data-a="${a}"${v!=null?` data-v="${E(v)}"`:''}><span>${ic}</span><b style="--n:${Math.max(4,l.replace(/&#\d+;/g,'x').length)}">${l}</b></button>`).join('')}</div>
      ${this._menu?this.menu(T,A,fan,swing,pre):''}
    </ha-card>`;
  }
  menu(T,A,fan,swing,pre){
    const m=this._menu; let title, list, cur, lab;
    if(m==='fan'){ title=T.mfan; list=A.fan_modes||[]; cur=fan; lab=v=>T.fans[v]||ACC_ESC(v); }
    else if(m==='swing'){ title=T.mswing; list=A.swing_modes||[]; cur=swing; lab=v=>T.sw[v]||ACC_ESC(v); }
    else { title=T.mpreset; list=A.preset_modes||[]; cur=pre; lab=v=>v==='none'?T.none:ACC_PL(T.presets,v); }
    return `<div class="mn" data-a="close"><h4>${title}<button data-a="close">✕</button></h4><div class="og">${list.map(v=>`<button class="o ${v===cur?'on':''}" data-a="pick" data-v="${ACC_ESC(v)}">${lab(v)}</button>`).join('')}</div></div>`;
  }
  unit(on,mode,col,tgt,wf){
    const N='#00E5FF'; let parts='';
    if(on&&!wf){
      const xs=[34,50,66,82,98,114,128,42,74,106,58,90,122];
      xs.forEach((x,i)=>{ const d=-(i*0.23).toFixed(2), dx=((i%3)-1)*8;
        let el;
        if(mode==='heat') el=`<path d="M${x} 62 q3 4 0 8 q-3 4 0 8" stroke="${col}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
        else if(mode==='dry') el=`<path d="M${x} 62 q3 5 0 7 q-3 -2 0 -7Z" fill="${col}" />`;
        else if(mode==='fan_only') el=`<path d="M${x-4} 62 q6 6 0 12" stroke="${col}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
        else el=`<g stroke="${col}" stroke-width="1.2" stroke-linecap="round"><line x1="${x-3}" y1="66" x2="${x+3}" y2="66"/><line x1="${x}" y1="63" x2="${x}" y2="69"/><line x1="${x-2}" y1="64" x2="${x+2}" y2="68"/><line x1="${x+2}" y1="64" x2="${x-2}" y2="68"/></g>`;
        parts+=`<g class="p" style="--dx:${dx}px;animation-delay:${d}s;filter:drop-shadow(0 0 3px ${col})">${el}</g>`; });
    } else if(on&&wf){
      for(let i=0;i<24;i++){ const x=22+i*5.2; parts+=`<circle cx="${x}" cy="${60+(i%3)*2}" r="1" fill="${col}" class="p" style="--dx:${((i%5)-2)*3}px;animation-delay:${-(i*0.17).toFixed(2)}s;animation-duration:4.5s"/>`; }
    }
    const holes=on&&wf?[...Array(28)].map((_,i)=>`<circle cx="${26+(i%14)*8.3}" cy="${40+Math.floor(i/14)*4}" r=".9" fill="${col}"/>`).join(''):'';
    return `<svg viewBox="0 0 160 150"><defs><linearGradient id="ub" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${N}22"/><stop offset="1" stop-color="${N}06"/></linearGradient><linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity="${on?.22:0}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>
      <polygon points="18,52 142,52 160,140 0,140" fill="url(#fl)"/>
      <g style="filter:drop-shadow(0 0 3px ${N}99)">
      <rect x="8" y="12" width="144" height="40" rx="12" fill="url(#ub)" stroke="${N}" stroke-width="1.4"/>
      <line x1="16" y1="22" x2="144" y2="22" stroke="${N}" stroke-width=".6" opacity=".5"/>
      <rect x="104" y="25" width="34" height="11" rx="2" fill="#020814" stroke="${col}" stroke-width=".8"/>
      <text x="121" y="33.5" text-anchor="middle" font-size="8" font-weight="700" font-family="Orbitron,monospace" fill="${col}" style="filter:drop-shadow(0 0 3px ${col})">${on&&tgt!=null?ACC_ESC(tgt)+'°':'OFF'}</text>
      <circle cx="96" cy="30.5" r="1.8" fill="${on?col:'#5b7a99'}" class="${on?'led':''}"/>
      ${holes}
      <g class="lv"><path d="M18 ${on?47:50} Q80 ${on?53:51} 142 ${on?47:50}" stroke="${col}" stroke-width="${on?2.4:1.4}" fill="none" stroke-linecap="round" style="filter:drop-shadow(0 0 4px ${col})"/></g>
      </g>${parts}
      <text x="80" y="9" text-anchor="middle" font-size="6" font-family="Orbitron,monospace" fill="${N}" opacity=".5" letter-spacing="2">${wf&&on?'WINDFREE':''}</text></svg>`;
  }
}
if(!customElements.get('ac-card')) customElements.define('ac-card',AcCard);
window.customCards=window.customCards||[];
window.customCards.push({type:'ac-card',name:'AC Card',description:'Futuristic animated air conditioner card with controls (made for Samsung: SmartThings or LocalThings)'});
console.info(`%c AC-CARD %c v${ACC_VERSION} `,'color:#020814;background:#00E5FF;font-weight:700','color:#00E5FF;background:#020814');
