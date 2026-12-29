/* Living pictures: one WebGL canvas moves the painting itself. Water, foliage, boats, candle light, pendulum, depth.
   Scene data (normalised picture coordinates): su=water, dal=foliage, on=foreground, sal=1 the foreground floats,
   isik=[x,y,radius,strength,isFlame], ibre=[x,y,r] needle, sarkac=[x0,x1,y0,y1] pendulum. Without WebGL the plain picture stays. */
{
const calm=matchMedia('(prefers-reduced-motion:reduce)'),N=8,RN=5;let cv,g,pr,U={},box,im,sc,raf=0,t0,last,ti,tm,rip=[],gust=0,tl=[0,0],to=[0,0],hz,dead=0,st=[],kal=1,yv=0,sy=0;            // kal: drawing quality, lowered on slow phones
const FS=`precision highp float;varying vec2 v;uniform sampler2D I,M;uniform vec2 C,O,P;uniform float T,A,Fl,Gs;uniform vec4 L[${N}];uniform vec2 K[${N}];uniform vec3 R[${RN}];uniform vec4 Nd,Pn;
float n1(float x){return .5+.25*sin(x*7.3)+.15*sin(x*17.1+1.3)+.1*sin(x*31.7);}
void main(){vec2 q=O+v*C;vec3 m=texture2D(M,q).rgb;vec2 u=q;
 u+=P*(.35+m.b*.9+q.y*.5)*vec2(.013,.007);
 if(Fl>.5)u+=m.b*vec2(.0022*sin(T*.7),.0042*sin(T*1.15)+(q.x-.5)*.012*sin(T*.9));
 float g=m.g*(.0028+.013*Gs);u+=g*vec2(sin(T*1.25+q.y*11.+q.x*6.),.4*sin(T*1.7+q.x*14.));
 float far=.35+.65*smoothstep(.35,1.,q.y);vec2 w=vec2(sin(q.y*130.-T*2.1+2.*sin(q.x*13.+T*.6))+.5*sin(q.y*237.+T*2.9+q.x*21.),.5*sin(q.x*38.+q.y*60.+T*1.6))*.0042*far;float hi=0.;
 for(int i=0;i<${RN};i++){vec3 r=R[i];if(r.z<4.){vec2 d=(q-r.xy)*vec2(1.,A*1.9);float s=length(d)+.0001,e=s-r.z*.13,k=exp(-e*e*900.)*exp(-r.z*1.1);w+=d/s*k*sin(e*150.)*.02;hi+=k*cos(e*150.)*.5;}}
 u+=w*m.r*texture2D(M,u+w).r;
 vec2 nd=(q-Nd.xy)*vec2(1.,A*1.35);float nr=length(nd);if(nr<Nd.z){float a=Nd.w*smoothstep(Nd.z,Nd.z*.8,nr),c=cos(a),s=sin(a);nd=mat2(c,-s,s,c)*nd;u=Nd.xy+nd/vec2(1.,A*1.35);}
 if(q.x>Pn.x&&q.x<Pn.y&&q.y>Pn.z&&q.y<Pn.w){float y=(q.y-Pn.z)/(Pn.w-Pn.z),x=(q.x-Pn.x)/(Pn.y-Pn.x);u.x+=.011*y*sin(T*3.1416)*sin(x*3.1416);}
 float dk=1.;vec3 ad=vec3(0.);
 for(int i=0;i<${N};i++){vec4 l=L[i];if(l.w>0.){vec2 d=(q-l.xy)*vec2(1.,A);float s=length(d),f=n1(T*1.3+float(i)*4.7),b=exp(-s*s/(l.z*l.z)),big=exp(-s*s/(l.z*l.z*9.));
  if(K[i].y>.5)u.x+=.0045*exp(-s*s/(l.z*l.z*.35))*sin(T*8.+q.y*70.)*K[i].x;
  ad+=vec3(1.,.66,.3)*(b*.36+big*.13)*l.w*(f-.42)*K[i].x;dk*=1.-(1.-K[i].x)*(b*.34+big*.3);}}
 vec3 c=texture2D(I,clamp(u,.001,.999)).rgb;float lu=dot(c,vec3(.3,.59,.11));
 c+=m.r*(hi*.32+pow(max(0.,sin(q.x*83.+T*1.1+q.y*40.)*sin(q.y*190.-T*1.9)),6.)*.3*(lu+.12));
 c=c*dk+ad*(lu*1.5+.1);gl_FragColor=vec4(c,1.);}`;
const VS='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
function init(){cv=document.createElement('canvas');cv.className='cnl';cv.setAttribute('aria-hidden','true');g=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});if(!g)return dead=1;
  const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o};
  try{pr=g.createProgram();g.attachShader(pr,sh(g.VERTEX_SHADER,VS));g.attachShader(pr,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))throw Error('link')}catch(e){console.warn('canli',e);return dead=1}
  g.useProgram(pr);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(pr,0,'p');const a=g.getAttribLocation(pr,'p');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
  for(const n of['I','M','C','O','P','T','A','Fl','Gs','L','K','R','Nd','Pn'])U[n]=g.getUniformLocation(pr,n);
  const tx=()=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v);return t};ti=tx();tm=tx();
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=1;off()})}
const mask=s=>{const c=document.createElement('canvas');c.width=108;c.height=192;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,108,192);const d=(L,f)=>{for(const p of L||[]){x.fillStyle=f;x.beginPath();p.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](a*108,b*192));x.fill()}};d(s.su,'#f00');d(s.dal,'#0f0');d(s.on,'#00f');return c};
const off=()=>{cancelAnimationFrame(raf);raf=0;box?.classList.remove('cn');cv?.remove();box=null};
const place=()=>{const r=im.naturalHeight/im.naturalWidth,w=box.clientWidth,h=box.clientHeight,[px,py]=getComputedStyle(im).objectPosition.split(' ').map(x=>parseFloat(x)/100),q=kal*Math.min(devicePixelRatio||1,1.75,900/w);cv.width=w*q|0;cv.height=h*q|0;g.viewport(0,0,cv.width,cv.height);const k=Math.max(w,h/r),cw=w/k,ch=h/(k*r);hz={r,cw,ch,ox:(1-cw)*px,oy:(1-ch)*py,w,h}};
const view=t=>{const z=1/(1.05+.035*Math.sin(t*.11)),cw=hz.cw*z,ch=hz.ch*z;return[cw,ch,hz.ox+(hz.cw-cw)/2,hz.oy+(hz.ch-ch)*.45]};
function frame(ms){raf=requestAnimationFrame(frame);if(!cv.isConnected||!box)return off();if(document.hidden||ms-last<31||!document.querySelector('#sheet').hidden)return;const b=box.getBoundingClientRect();if(b.bottom<0)return;const ara=ms-last,dt=Math.min(.1,ara/1000);last=ms;if(ara<400){yv+=ara;if(++sy===30){if(yv/30>58&&kal>.45){kal*=.72;place()}yv=sy=0}}const t=(ms-t0)/1000;if(box.clientWidth!==hz.w||Math.abs(box.clientHeight-hz.h)>2)place();
  tl[0]+=(to[0]-tl[0])*.07;tl[1]+=(to[1]-tl[1])*.07;to[0]*=.995;to[1]*=.995;gust*=.965;const[cw,ch,ox,oy]=view(t);
  g.uniform2f(U.C,cw,ch);g.uniform2f(U.O,ox,oy);g.uniform2f(U.P,tl[0]+.8*Math.sin(t*.33),tl[1]+.5*Math.sin(t*.27+1));g.uniform1f(U.T,t);g.uniform1f(U.Gs,gust);
  st.forEach(s=>{if(s.off&&ms>s.off){s.off=0;s.on=1;s.uf||window.ses?.fx('kibrit')}s.k+=(s.on-s.k)*Math.min(1,dt*(s.on?3:9))});const K=[];for(let i=0;i<N;i++)K.push(st[i]?.k??1,st[i]?.a?1:0);g.uniform2fv(U.K,K);
  const R=[];for(let i=0;i<RN;i++){const r=rip[i];R.push(r?r.x:0,r?r.y:0,r?t-r.t:9)}g.uniform3fv(U.R,R);if(sc.ibre)g.uniform4f(U.Nd,...sc.ibre,.07*Math.sin(t*1.1)*Math.sin(t*.37)+gust*.9*Math.sin(t*7));
  if(sc.su&&Math.random()<.006)rip=[{x:.15+.7*Math.random(),y:.5+.45*Math.random(),t},...rip].slice(0,RN);
  g.drawArrays(g.TRIANGLES,0,3)}
window.canli=(el,s)=>{off();if(!el||!s||dead||calm.matches)return;const i=el.querySelector(':scope>img');if(!i)return;if(!cv)init();if(dead)return;const start=()=>{if(!el.isConnected||box)return;box=el;im=i;sc=s;try{
    g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,ti);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,im);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,tm);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,mask(s))}catch(e){dead=1;return off()}
    g.uniform1i(U.I,0);g.uniform1i(U.M,1);st=(s.isik||[]).map(l=>({k:1,on:1,a:l[4]}));const L=[];for(let k=0;k<N;k++){const l=s.isik?.[k];L.push(...(l?l.slice(0,4):[0,0,1,0]))}g.uniform4fv(U.L,L);g.uniform4f(U.Nd,0,0,0,0);g.uniform4f(U.Pn,...(s.sarkac?[s.sarkac[0],s.sarkac[1],s.sarkac[2],s.sarkac[3]]:[0,0,0,0]));g.uniform1f(U.Fl,s.sal?1:0);
    i.after(cv);place();g.uniform1f(U.A,hz.r);rip=[];t0=performance.now()-4000;last=0;el.classList.add('cn');raf=requestAnimationFrame(frame)};
  i.complete&&i.naturalWidth?start():i.addEventListener('load',start,{once:true})};
// touch: water ripples, a flame goes out and is lit again, leaves and petals move
const inside=(P,x,y)=>P?.some(p=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c});
document.addEventListener('click',e=>{if(!box||e.target.closest('button,a,input,textarea')||!box.contains(e.target))return;const b=box.getBoundingClientRect(),t=(performance.now()-t0)/1000,[cw,ch,ox,oy]=view(t),x=ox+(e.clientX-b.left)/b.width*cw,y=oy+(e.clientY-b.top)/b.height*ch;
  const f=(sc.isik||[]).findIndex((l,i)=>st[i].a&&Math.hypot(x-l[0],(y-l[1])*hz.r)<Math.max(.09,l[2]));if(f>=0){const s=st[f];s.on=s.on?0:1;s.off=s.on?0:performance.now()+6000;window.ses?.fx(s.on?'kibrit':'uf');return}
  if(inside(sc.su,x,y)&&!inside(sc.on,x,y)){rip=[{x,y,t},...rip].slice(0,RN);return window.ses?.fx('su')}
  gust=1;window.ses?.fx(sc.ibre?'tik':'ruzgar')});
document.addEventListener('pointermove',e=>{if(!box)return;to=[(e.clientX/innerWidth-.5)*3,(e.clientY/innerHeight-.5)*2]},{passive:true});
addEventListener('deviceorientation',e=>{if(!box||e.gamma==null)return;to=[Math.max(-1.6,Math.min(1.6,e.gamma/16)),Math.max(-1,Math.min(1,(e.beta-45)/28))]});
}
