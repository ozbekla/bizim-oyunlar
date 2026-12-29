/* One flat record per game: key -> {v,ts,by}. The newest ts wins.
   Always kept on this phone; with AYAR.db and a room it is also shared through Firebase's REST API. */
class Ortak{
  constructor(game,room,onChange){
    this.name='bizim:'+game+':'+(room||'telefon');this.room=room;this.cb=onChange;this.m={};this.out={};this.on=false;
    try{const s=JSON.parse(localStorage.getItem(this.name)||'{}');this.m=s.m||{};this.out=s.out||{}}catch(e){}
    this.url=window.AYAR.db&&room?window.AYAR.db.replace(/\/$/,'')+'/odalar/'+room:'';
    if(this.url){this.open();document.addEventListener('visibilitychange',()=>{if(!document.hidden)this.open()});addEventListener('online',()=>this.open())}
  }
  get shared(){return !!this.url}
  save(){try{localStorage.setItem(this.name,JSON.stringify({m:this.m,out:this.out}))}catch(e){}}
  get(k){const r=this.m[k];return r&&r.v!==null?r.v:undefined}
  all(p){return Object.keys(this.m).filter(k=>k.startsWith(p)&&this.m[k].v!==null).map(k=>({k,...this.m[k]}))}
  set(k,v,by){const r={v,ts:Math.max(Date.now(),(this.m[k]?.ts||0)+1),by:by||''};this.m[k]=r;if(this.url)this.out[k]=1;this.save();this.push()}
  take(o){let n=[];for(const k in o||{}){const r=o[k];if(!r||typeof r!=='object'||!('ts' in r))continue;if(!('v' in r))r.v=null;if(!this.m[k]||r.ts>this.m[k].ts){this.m[k]=r;delete this.out[k];n.push(k)}}if(n.length){this.save();this.cb(n)}}
  async push(){
    if(!this.url||this.busy)return;this.busy=true;
    try{let ks;while((ks=Object.keys(this.out)).length){const b={},t={};for(const k of ks){const r=this.m[k];b[k]=r.v===null?{ts:r.ts,by:r.by,sil:1}:r;t[k]=r.ts}
      const q=await fetch(this.url+'.json',{method:'PATCH',body:JSON.stringify(b)});if(!q.ok)throw q.status;for(const k of ks)if(this.m[k].ts===t[k])delete this.out[k];this.save()}}
    catch(e){clearTimeout(this.rt);this.rt=setTimeout(()=>this.push(),6000)}this.busy=false;
  }
  open(){
    this.es?.close();const es=this.es=new EventSource(this.url+'.json');
    const live=x=>{if(this.on!==x){this.on=x;this.cb([])}};
    const got=e=>{const j=JSON.parse(e.data);if(!j)return;const p=j.path.split('/').filter(Boolean);if(!p.length)this.take(j.data);else if(p.length===1)this.take({[p[0]]:j.data});live(true)};
    es.addEventListener('put',got);es.addEventListener('patch',got);es.onerror=()=>live(false);this.push();
  }
}
