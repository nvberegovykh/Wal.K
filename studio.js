import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const $ = (s) => document.querySelector(s);
const canvas = $('#shoe-canvas');
const frame = $('#viewer-frame');
const loading = $('#viewer-loading');
const productImage = $('#product-image');
const productSources = {
  p1: 'assets/product/p1-low-lace.jpg',
  p2: 'assets/product/p2-high-lace.jpg',
  p3: 'assets/product/p3-low-stretch.jpg',
  p4: 'assets/product/p4-high-stretch.jpg',
  heel: 'assets/product/view-heel.jpg'
};
const scene = new THREE.Scene();
scene.background = new THREE.Color('#f5f5f6');
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
camera.position.set(0, 2.25, 6.1);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = .07;
controls.target.set(0, .48, 0);
controls.minDistance = 3.7;
controls.maxDistance = 12;
controls.maxPolarAngle = Math.PI * .48;
scene.add(new THREE.HemisphereLight(0xffffff, 0xd5d2df, 2.2));
const key = new THREE.DirectionalLight(0xffffff, 3.1); key.position.set(-3, 7, 5); scene.add(key);
const fill = new THREE.DirectionalLight(0xe5dcff, 1.5); fill.position.set(4, 3, -4); scene.add(fill);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: .09 }));
ground.rotation.x = -Math.PI/2; ground.position.y = -.45; ground.receiveShadow = true; scene.add(ground);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; key.castShadow = true;

const shoe = new THREE.Group(); scene.add(shoe);
const parts = {};
const color = new THREE.Color('#b99bea');
let exploded = false;
let activeView = 'side';
const mat = (c, roughness=.55, metalness=0) => new THREE.MeshStandardMaterial({color:c, roughness, metalness});
const soleMat = mat('#dedce4', .72);
const edgeMat = mat('#c9c6d1', .62);
const upperMat = new THREE.MeshStandardMaterial({color, roughness:.47, metalness:.02});
const detailMat = mat('#9381b2', .48);
const darkMat = mat('#5b5368', .72);

function loft(name, stations, material, shell=false) {
  const points=48, positions=[], indices=[];
  stations.forEach(([x,w,b,h],i)=>{
    for(let j=0;j<=points;j++){
      const a=2*Math.PI*j/points;
      const yy=Math.sin(a), zz=Math.cos(a);
      positions.push(x, b+h*yy, w*zz);
    }
    if(i) for(let j=0;j<points;j++){
      const a=(i-1)*(points+1)+j, b0=a+points+1;
      indices.push(a,b0,a+1,a+1,b0,b0+1);
    }
  });
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();
  const m=new THREE.Mesh(g,material);m.name=name;m.castShadow=true;m.receiveShadow=true;shoe.add(m);parts[name]=m;return m;
}
function ball(name, pos, scale, material, parent=shoe) { const m=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),material);m.name=name;m.position.set(...pos);m.scale.set(...scale);m.castShadow=true;parent.add(m);return m; }
function tube(name, pts, radius, material, parent=shoe) { const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));const m=new THREE.Mesh(new THREE.TubeGeometry(curve,32,radius,10,false),material);m.name=name;m.castShadow=true;parent.add(m);return m; }
function clearShoe(){while(shoe.children.length){const o=shoe.children.pop();o.geometry?.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());}Object.keys(parts).forEach(k=>delete parts[k]);}
function build(){
  clearShoe();
  const p=$('#model-select').value, high=p==='p2'||p==='p4', stretch=p==='p3'||p==='p4';
  const width=Number($('#width-select').value)/100;
  // Sculpted pod outsole and a soft raised midsole band.
  loft('outsole',[[-1.54,.36,-.23,.17],[-1.32,.49,-.24,.2],[-.82,.55,-.25,.21],[-.1,.57,-.25,.22],[.62,.58,-.25,.22],[1.15,.53,-.24,.2],[1.46,.42,-.22,.17],[1.57,.25,-.22,.13]],soleMat).scale.z=width;
  loft('midsole',[[-1.49,.34,-.04,.11],[-1.27,.47,-.045,.12],[-.7,.52,-.045,.12],[.1,.54,-.04,.12],[.83,.52,-.04,.12],[1.32,.44,-.035,.11],[1.53,.25,-.025,.07]],edgeMat).scale.z=width;
  // Rounded upper shell: ankle and toe rise naturally toward the instep.
  loft('upper',[[-1.31,.31,.23,.21],[-1.08,.39,.27,.34],[-.73,.43,.3,.42],[-.3,.44,.31,.47],[.22,.43,.3,.43],[.67,.4,.27,.33],[1.02,.34,.24,.24],[1.28,.23,.23,.16]],upperMat).scale.z=width;
  // Heel counter and the signature triple pod ornament.
  const heel=ball('heel-counter',[-1.19,.38,0],[.21,.22,.23*width],mat('#c5b4e5',.58));parts['heel-counter']=heel;
  const pods=new THREE.Group();pods.name='heel-pods';shoe.add(pods);parts['heel-pods']=pods;
  ball('pod-main',[-1.47,.24,.25*width],[.13,.13,.12],detailMat,pods);
  ball('pod-upper',[-1.40,.38,.25*width],[.105,.105,.095],detailMat,pods);
  ball('pod-lower',[-1.39,.14,.25*width],[.09,.09,.08],detailMat,pods);
  // Eyelets and a real lace path, or a broad flexible bridge.
  // A clean flowing side seam gives the 3D form a recognizable upper panel.
  tube('side-panel', [[-1.02,.37,.345*width],[-.72,.54,.39*width],[-.36,.66,.41*width],[.05,.65,.405*width],[.43,.53,.38*width],[.91,.34,.31*width]],.018,mat('#e7def5',.52));
  if(stretch){
    const bridgeMat=mat(color,.4);
    const bridge=loft('stretch-bridge',[[-.67,.16,.48,.08],[-.4,.27,.54,.12],[-.05,.3,.55,.12],[.27,.27,.5,.1],[.48,.18,.42,.07]],bridgeMat);bridge.scale.z=width;
    for(let i=0;i<7;i++){const x=-.6+i*.15; tube('bridge-rib-'+i,[[x,.48,.2*width],[x+.035,.57,.1*width],[x,.61,0],[x+.035,.57,-.1*width],[x,.48,-.2*width]],.012,mat('#e5d9fb',.5));}
  } else {
    for(let i=0;i<5;i++){
      const x=-.50+i*.17, y=.68-i*.018, z=.405*width;
      for(const s of [-1,1]) ball('eyelet', [x,y,s*z*.85],[.026,.023,.012],darkMat);
      tube('lace-'+i,[[x-.055,y+.012,z],[x+.05,y+.035,z+.008],[x+.055,y+.01,z]],.018,mat('#fff',.3));
    }
  }
  if(high){
    const collar=loft('high-collar',[[-1.07,.32,.39,.29],[-.94,.36,.48,.42],[-.68,.36,.53,.47],[-.46,.31,.54,.4]],upperMat);collar.scale.z=width;
    tube('collar-piping',[[-1.07,.64,.27*width],[-.94,.84,.26*width],[-.68,.88,.25*width],[-.46,.76,.23*width]],.025,mat('#eee7f7',.45));
  }
  if($('#perforation-toggle').checked){
    const spacing=Number($('#pitch-range').value), step=.08+spacing/1000;
    const pattern=$('#pattern-select').value;
    const bumps=new THREE.Group();bumps.name='perforation-preview';shoe.add(bumps);parts['perforation-preview']=bumps;
    for(let row=0;row<3;row++)for(let i=0;i<15;i++){
      let x=-.72+i*step;
      if(x>.7)continue;
      const y=.43+row*.085+Math.max(0,1-Math.abs(x)*.55)*.08;
      if((pattern==='A3'||pattern==='B1')&&(i+row)%2)continue;
      if(pattern==='B2'&&i%4===0)continue;
      const z=(.375-Math.max(0,x)*.045)*width;
      ball('perforation',[x,y,z],[.018,.013,.006],darkMat,bumps);
    }
  }
  shoe.position.set(0, 0, 0);
  $('#product-subtitle').textContent=`Wal.K · ${p.toUpperCase()} / ${high?'High':'Low'} ${stretch?'stretch':'lace'}`;
  $('#model-note').textContent=`${high?'Higher collar':'Low profile'} with ${stretch?'a flexible bridge closure':'conventional lace closure'}.`;
  showProductView(p);
  applyExploded();
  updateUpperColor();
}
function showProductView(view){
  const family = view === 'heel' ? $('#model-select').value : view;
  const source = productSources[view] || productSources[family] || productSources.p1;
  productImage.src = source;
  productImage.alt = view === 'heel'
    ? 'Wal.K footwear concept heel detail with three sculpted pods'
    : `Wal.K ${family.toUpperCase()} footwear concept product render`;
  $('#product-subtitle').textContent = view === 'heel'
    ? `Wal.K · ${family.toUpperCase()} / Heel detail`
    : `Wal.K · ${family.toUpperCase()} / ${family === 'p2' || family === 'p4' ? 'High' : 'Low'} ${family === 'p3' || family === 'p4' ? 'stretch' : 'lace'}`;
  document.querySelectorAll('.gallery-thumb').forEach(button => {
    const selected = button.dataset.gallery === view;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
}
function applyExploded(){
  shoe.children.forEach(o=>{
    let y=0;
    if(o.name==='outsole')y=-.32;
    else if(o.name==='midsole')y=-.15;
    else if(o.name==='upper')y=.2;
    else if(o.name==='high-collar'||o.name==='stretch-bridge'||o.name==='side-panel'||o.name==='collar-piping'||o.name==='perforation-preview'||o.name.startsWith('lace-')||o.name==='eyelet')y=.28;
    else if(o.name==='heel-counter'||o.name==='heel-pods')y=.17;
    o.position.y=exploded?y:0;
  });
}
function updateUpperColor(){const c=$('.swatch.active')?.dataset.color||'#b99bea';upperMat.color.set(c);upperMat.needsUpdate=true;shoe.traverse(o=>{if(o.material?.color&&o.name==='stretch-bridge')o.material.color.set(c);});}
function resize(){const w=frame.clientWidth,h=frame.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(frame);resize();
function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera);}animate();
requestAnimationFrame(()=>requestAnimationFrame(()=>{resize();$('#model-select').dispatchEvent(new Event('change',{bubbles:true}));$('#save-state').innerHTML='<i></i> Local draft';loading?.classList.add('hidden');}));
$('#model-select').addEventListener('change',build);
document.querySelectorAll('.swatch').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.swatch').forEach(x=>x.classList.remove('active'));b.classList.add('active');$('#swatch-name').textContent=b.dataset.name;updateUpperColor();}));
$('#width-select').addEventListener('change',build);
$('#perforation-toggle').addEventListener('change',build);
$('#pattern-select').addEventListener('change',build);
$('#pitch-range').addEventListener('input',e=>{$('#pitch-readout').value=e.target.value+' mm';build();});
$('#size-select').addEventListener('change',e=>{$('#length-readout').textContent=(Number(e.target.value)*6.19).toFixed(0)+' mm';});
const materialCopy={
 'TPU · FDM':['Flexible upper study','Confirm filament grade, nozzle, temperature and deformation limits.'],
 'TPU · SLS':['Flexible powder bed study','Validate powder aging, recovery, fatigue and finishing.'],
 'PA12 · SLS / MJF':['Rigid shell candidate','Useful for rigid studies; test flex, abrasion and skin contact.'],
 'Elastic resin · SLA / DLP':['Elastic resin candidate','Check cure, tear, fatigue and residual chemistry.'],
 'Silicone system':['Soft interface candidate','Requires a defined cure, bonding and skin contact review.'],
 'Glass / carbon filled':['Reinforcement candidate','Filled grades may be abrasive or brittle at thin edges.']};
$('#material-select').addEventListener('change',e=>{const [t,c]=materialCopy[e.target.value];$('#material-title').textContent=t;$('#material-copy').textContent=c;});
document.querySelectorAll('.step-button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.step-button').forEach(x=>x.classList.toggle('active',x===b));document.querySelector('#panel-'+b.dataset.section)?.scrollIntoView({behavior:'smooth',block:'start'});}));
document.querySelectorAll('.gallery-thumb').forEach(b=>b.addEventListener('click',()=>{
  const view=b.dataset.gallery;
  if(view!=='heel')$('#model-select').value=view;
  build();
  showProductView(view);
}));
$('#fullscreen').addEventListener('click',async()=>{if(!document.fullscreenElement)await frame.requestFullscreen?.();else await document.exitFullscreen?.();});
function config(){return {product:'Wal.K modular footwear concept',model:$('#model-select').value,sizeEU:Number($('#size-select').value),width:$('#width-select').selectedOptions[0].text,perforation:$('#perforation-toggle').checked?{family:$('#pattern-select').value,spacingMm:Number($('#pitch-range').value)}:null,materialStudy:$('#material-select').value,generatedAt:new Date().toISOString(),notice:'Concept study only. Product renders are fixed reference images; fit and surface controls are recorded in this specification. Not manufacturing-ready or certified for wear.'};}
function download(){const blob=new Blob([JSON.stringify(config(),null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`walk-${$('#model-select').value}-build-spec.json`;a.click();URL.revokeObjectURL(a.href);$('#toast-message').textContent='Build specification downloaded';$('#toast').show();setTimeout(()=>$('#toast').close(),1800);}
$('#download-spec').addEventListener('click',download);$('#export-top').addEventListener('click',download);
$('#more-actions').addEventListener('click',()=>{const txt='Wal.K Studio\nA research prototype for modular footwear form studies.\n\nChoose a product family, explore the render studies, then export the configuration as JSON.';navigator.clipboard?.writeText(txt);$('#toast-message').textContent='Studio details copied';$('#toast').show();setTimeout(()=>$('#toast').close(),1600);});
document.querySelectorAll('input,select').forEach(el=>el.addEventListener('change',()=>{$('#save-state').innerHTML='<i></i> Draft updated';}));

export {shoe,controls,camera};
