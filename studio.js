import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { STLExporter } from 'three/addons/exporters/STLExporter.js';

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
camera.position.set(1.05, 2.55, 3.7);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = .07;
controls.target.set(0, .48, 0);
controls.minDistance = 2.8;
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
let designBounds = new THREE.Box3();
const color = new THREE.Color('#b99bea');
let exploded = false;
let activeView = 'quarter';
const draftKey='walkk-studio-draft-v2';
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
  const first=stations[0], last=stations.at(-1), ring=points+1;
  const startCenter=positions.length/3; positions.push(first[0],first[2],0);
  const endCenter=startCenter+1; positions.push(last[0],last[2],0);
  for(let j=0;j<points;j++){
    indices.push(startCenter,j+1,j);
    const end=(stations.length-1)*ring;
    indices.push(endCenter,end+j,end+j+1);
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();
  const m=new THREE.Mesh(g,material);m.name=name;m.castShadow=true;m.receiveShadow=true;shoe.add(m);parts[name]=m;return m;
}
function ball(name, pos, scale, material, parent=shoe) { const m=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),material);m.name=name;m.position.set(...pos);m.scale.set(...scale);m.castShadow=true;parent.add(m);return m; }
function tube(name, pts, radius, material, parent=shoe) {
  const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),segments=32,sides=10,frames=curve.computeFrenetFrames(segments,false),positions=[],indices=[];
  for(let i=0;i<=segments;i++){
    const center=curve.getPointAt(i/segments);
    for(let j=0;j<sides;j++){
      const angle=j/sides*Math.PI*2,normal=frames.normals[i].clone().multiplyScalar(Math.cos(angle)).addScaledVector(frames.binormals[i],Math.sin(angle));
      positions.push(center.x+normal.x*radius,center.y+normal.y*radius,center.z+normal.z*radius);
    }
  }
  const startCenter=positions.length/3;const p0=curve.getPointAt(0);positions.push(p0.x,p0.y,p0.z);
  const endCenter=startCenter+1;const p1=curve.getPointAt(1);positions.push(p1.x,p1.y,p1.z);
  for(let i=0;i<segments;i++)for(let j=0;j<sides;j++){
    const a=i*sides+j,b=i*sides+(j+1)%sides,c=(i+1)*sides+j,d=(i+1)*sides+(j+1)%sides;
    indices.push(a,b,c,b,d,c);
  }
  for(let j=0;j<sides;j++){
    const next=(j+1)%sides,last=segments*sides;
    indices.push(startCenter,next,j,endCenter,last+j,last+next);
  }
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setIndex(indices);geometry.computeVertexNormals();
  const m=new THREE.Mesh(geometry,material);m.name=name;m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function torus(name,pos,radius,tubeRadius,material,parent=shoe){const m=new THREE.Mesh(new THREE.TorusGeometry(radius,tubeRadius,16,56),material);m.name=name;m.position.set(...pos);m.castShadow=true;parent.add(m);return m;}
function clearShoe(){while(shoe.children.length){const o=shoe.children.pop();o.geometry?.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());}Object.keys(parts).forEach(k=>delete parts[k]);}
function build(){
  clearShoe();
  const p=$('#model-select').value, high=p==='p2'||p==='p4', stretch=p==='p3'||p==='p4';
  const width=Number($('#width-select').value)/100;
  // Sculpted pod outsole and a soft raised midsole band.
  loft('outsole',[[-1.54,.36,-.23,.17],[-1.32,.49,-.24,.2],[-.82,.55,-.25,.21],[-.1,.57,-.25,.22],[.62,.58,-.25,.22],[1.15,.53,-.24,.2],[1.46,.42,-.22,.17],[1.57,.25,-.22,.13]],soleMat).scale.z=width;
  loft('midsole',[[-1.49,.34,-.04,.11],[-1.27,.47,-.045,.12],[-.7,.52,-.045,.12],[.1,.54,-.04,.12],[.83,.52,-.04,.12],[1.32,.44,-.035,.11],[1.53,.25,-.025,.07]],edgeMat).scale.z=width;
  // Keep the outsole continuous; segmented sphere pods made the side profile look lumpy.
  for(let i=0;i<6;i++){const x=-1.18+i*.46;for(const side of [-1,1])tube(`flex-groove-${i}-${side}`,[[x,-.265,side*.52*width],[x+.04,-.335,side*.50*width],[x+.10,-.39,side*.44*width]],.012,mat('#b6b3bf',.82));}
  // Rounded upper shell: ankle and toe rise naturally toward the instep.
  loft('upper',[[-1.31,.27,.18,.22],[-1.08,.35,.2,.33],[-.8,.4,.2,.42],[-.48,.42,.18,.49],[-.12,.4,.14,.47],[.28,.38,.1,.41],[.65,.35,.05,.33],[.99,.3,.015,.24],[1.25,.2,0,.15]],upperMat).scale.z=width;
  // Heel counter and the signature triple pod ornament.
  const heel=ball('heel-counter',[-1.19,.38,0],[.21,.22,.23*width],mat('#c5b4e5',.58));parts['heel-counter']=heel;
  const pods=new THREE.Group();pods.name='heel-pods';shoe.add(pods);parts['heel-pods']=pods;
  ball('pod-main',[-1.47,.24,.25*width],[.13,.13,.12],detailMat,pods);
  ball('pod-upper',[-1.40,.38,.25*width],[.105,.105,.095],detailMat,pods);
  ball('pod-lower',[-1.39,.14,.25*width],[.09,.09,.08],detailMat,pods);
  // Eyelets and a real lace path, or a broad flexible bridge.
  // Layered quarter overlays create a clear toe, vamp and heel on both sides.
  for(const side of [-1,1]){const z=side*.395*width,panelMat=mat('#d7c8f1',.56);tube(`quarter-overlay-${side}`, [[-1.02,.4,z],[-.76,.56,z*1.02],[-.42,.69,z*1.03],[.02,.68,z*1.02],[.42,.54,z],[.86,.34,z*.9]],.043,panelMat);
    tube(`swoosh-panel-${side}`, [[-.68,.31,z*1.05],[-.35,.36,z*1.08],[.02,.49,z*1.08],[.42,.55,z*1.03],[.72,.42,z*.98]],.024,mat('#eee9f6',.58));tube(`toe-seam-${side}`, [[.08,.33,z*.95],[.38,.42,z*1.02],[.7,.39,z],[.99,.27,z*.84]],.014,mat('#efe9f7',.55));}
  ball('tongue',[-.13,.59,0],[.43,.075,.19],mat('#d5c5ef',.68));
  ball('collar-opening',[-.96,.62,0],[.19,.018,.16],darkMat);
  torus('low-collar-rim',[-.96,.65,0],.19,.035,mat('#e7def5',.49));
  if(stretch){
    const bridgeMat=mat(color,.4);
    const bridge=loft('stretch-bridge',[[-.67,.16,.48,.08],[-.4,.27,.54,.12],[-.05,.3,.55,.12],[.27,.27,.5,.1],[.48,.18,.42,.07]],bridgeMat);bridge.scale.z=width;
    for(let i=0;i<7;i++){const x=-.6+i*.15; tube('bridge-rib-'+i,[[x,.48,.2*width],[x+.035,.57,.1*width],[x,.61,0],[x+.035,.57,-.1*width],[x,.48,-.2*width]],.012,mat('#e5d9fb',.5));}
  } else {
    for(let i=0;i<6;i++){
      const x=-.58+i*.15,y=.72-i*.026,z=.365*width,nextX=x+.15,nextY=y-.026;
      for(const side of [-1,1])ball(`eyelet-${i}-${side}`, [x,y,side*z],[.025,.025,.014],detailMat);
      tube(`lace-cross-a-${i}`,[[x,y,z],[nextX,nextY,-z]],.018,mat('#fff',.31));
      tube(`lace-cross-b-${i}`,[[x,y,-z],[nextX,nextY,z]],.018,mat('#f5f1fb',.35));
    }
  }
  if(high){
    const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.22,.28,.32,48,2,false),upperMat);shaft.name='high-collar-shaft';shaft.position.set(-.96,.79,0);shaft.scale.z=width;shaft.castShadow=true;shoe.add(shaft);
    torus('high-collar-rim',[-.96,.96,0],.22,.045,mat('#eee7f7',.45));
    ball('high-collar-opening',[-.96,.965,0],[.18,.014,.14],darkMat);
  }
  shoe.position.set(0, 0, 0);
  // Match the product renders: toe to the left, heel to the right.
  shoe.rotation.y = Math.PI;
  designBounds = getDesignBounds();
  updateShoeScale();
  $('#product-subtitle').textContent=`Wal.K · ${high?'High':'Low'} / ${stretch?'Stretch':'Lace'}`;
  document.querySelectorAll('.variant-option').forEach(button=>{const selected=button.dataset.variant===p;button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));});
  updateDimensions();
  showProductView(p);
  applyExploded();
  updatePartColors();
  updatePrice();
  saveDraft();
}
function showProductView(view){
  const family = view === 'heel' ? $('#model-select').value : view;
  const source = productSources[view] || productSources[family] || productSources.p1;
  productImage.src = source;
  productImage.alt = view === 'heel'
    ? 'Wal.K footwear concept heel detail with three sculpted pods'
    : `Wal.K ${family === 'p2' || family === 'p4' ? 'high' : 'low'} ${family === 'p3' || family === 'p4' ? 'stretch' : 'lace'} footwear concept product render`;
  $('#product-subtitle').textContent = view === 'heel'
    ? `Wal.K · ${family.toUpperCase()} / Heel detail`
    : `Wal.K · ${family === 'p2' || family === 'p4' ? 'High' : 'Low'} / ${family === 'p3' || family === 'p4' ? 'Stretch' : 'Lace'}`;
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
function updatePartColors(){
  const upper=$('#color-upper').value,midsole=$('#color-midsole').value,outsole=$('#color-outsole').value;
  upperMat.color.set(upper);edgeMat.color.set(midsole);soleMat.color.set(outsole);
  shoe.traverse(o=>{
    if(!o.material?.color)return;
    if(['upper','stretch-bridge','tongue','high-collar-shaft'].includes(o.name)||o.name.startsWith('quarter-overlay'))o.material.color.set(upper);
    else if(o.name==='midsole')o.material.color.set(midsole);
    else if(o.name==='outsole')o.material.color.set(outsole);
    o.material.needsUpdate=true;
  });
}
function updateDimensions(){
  const {eu,footLength,modelLength,width,height}=physicalDimensions();
  $('#length-readout').textContent=`${footLength} mm`;
  $('#model-length-readout').textContent=`${modelLength} mm`;
  $('#model-dimensions').textContent=`Approx. mesh bounds · EU ${eu} · ${modelLength} × ${width} × ${height} mm`;
}
function physicalDimensions(){
  const eu=Number($('#size-select').value),footLength=Math.round(eu*6.19),modelLength=footLength+12,width=Number($('#width-select').value);
  const size=designBounds.getSize(new THREE.Vector3());
  const height=Math.round(size.y/size.x*modelLength);
  return {eu,footLength,modelLength,width,height};
}
function getDesignBounds(){
  const mesh=shoe.clone(true);mesh.scale.set(1,1,1);mesh.position.set(0,0,0);mesh.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(mesh);
}
function updateShoeScale(){
  if(!shoe.children.length)return;
  const modelLength=Math.round(Number($('#size-select').value)*6.19)+12,scale=modelLength/272;
  shoe.scale.set(scale,scale,1);
}
function updatePrice(){
  // Keep the estimate honest until production costs are validated.
  $('#price-readout').textContent='$220–$320';
  $('#price-breakdown').textContent='Early made-to-order target · final quote depends on material and production method.';
}
function saveDraft(){
  const draft={model:$('#model-select').value,size:$('#size-select').value,width:$('#width-select').value,colors:{upper:$('#color-upper').value,midsole:$('#color-midsole').value,outsole:$('#color-outsole').value}};
  try{localStorage.setItem(draftKey,JSON.stringify(draft));$('#save-state').innerHTML='<i></i> Draft saved';}catch{$('#save-state').innerHTML='<i></i> Session only';}
}
function restoreDraft(){
  try{
    const draft=JSON.parse(localStorage.getItem(draftKey)||'null');if(!draft)return false;
    if(['p1','p2','p3','p4'].includes(draft.model))$('#model-select').value=draft.model;
    if([...$('#size-select').options].some(option=>option.value===draft.size))$('#size-select').value=draft.size;
    if(['94','100','108'].includes(draft.width))$('#width-select').value=draft.width;
    if(/^#[0-9a-f]{6}$/i.test(draft.colors?.upper||''))$('#color-upper').value=draft.colors.upper;
    if(/^#[0-9a-f]{6}$/i.test(draft.colors?.midsole||''))$('#color-midsole').value=draft.colors.midsole;
    if(/^#[0-9a-f]{6}$/i.test(draft.colors?.outsole||''))$('#color-outsole').value=draft.colors.outsole;
    return true;
  }catch{return false;}
}
function setPreviewMode(mode){
  const photo=mode==='photo';productImage.hidden=!photo;canvas.hidden=photo;
  frame.dataset.previewMode=mode;
  document.querySelectorAll('.mode-button').forEach(button=>{const selected=button.dataset.mode===mode;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));});
  if(!photo)requestAnimationFrame(resize);
}
function setCameraView(view){
  const positions={quarter:[1.05,2.55,3.7],side:[0,1.05,3.8],top:[0,4.3,.01],heel:[-3.8,1.25,0]};
  activeView=view;camera.position.set(...(positions[view]||positions.quarter));controls.target.set(0,.3,0);controls.update();
  document.querySelectorAll('.camera-view').forEach(button=>{const selected=button.dataset.camera===view;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));});
}
function exportStl(){
  const {eu,modelLength,width,height}=physicalDimensions();
  try{
    const mesh=shoe.clone(true);mesh.scale.set(1,1,1);mesh.position.set(0,0,0);
    mesh.updateMatrixWorld(true);const bounds=designBounds,size=bounds.getSize(new THREE.Vector3());
    mesh.scale.set(modelLength/size.x,modelLength/size.x,width/size.z);mesh.rotation.x=Math.PI/2;mesh.position.z=-bounds.min.y*mesh.scale.y;mesh.updateMatrixWorld(true);
    const data=new STLExporter().parse(mesh,{binary:true});
    const blob=new Blob([data],{type:'model/stl'}),url=URL.createObjectURL(blob),a=document.createElement('a');
    const style=$('#model-select').selectedOptions[0].textContent.toLowerCase().replaceAll(' ','-');
    a.href=url;a.download=`walk-concept-${style}-eu${eu}-${modelLength}x${width}x${height}mm.stl`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
    $('#toast-message').textContent=`Sized concept STL exported · ${modelLength} × ${width} × ${height} mm`;
  }catch(error){$('#toast-message').textContent=`STL export failed: ${error.message||'model could not be serialized'}`;}
  $('#toast').show();setTimeout(()=>$('#toast').close(),4500);
}
function resize(){const w=frame.clientWidth,h=frame.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(frame);resize();
function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera);}animate();
const restored=restoreDraft();
requestAnimationFrame(()=>requestAnimationFrame(()=>{resize();$('#model-select').dispatchEvent(new Event('change',{bubbles:true}));setPreviewMode('photo');setCameraView('quarter');$('#save-state').innerHTML=`<i></i> ${restored?'Draft restored':'Draft ready'}`;loading?.classList.add('hidden');}));
$('#model-select').addEventListener('change',build);
$('#width-select').addEventListener('change',build);
$('#size-select').addEventListener('change',()=>{updateShoeScale();updateDimensions();updatePrice();saveDraft();setPreviewMode('3d');});
document.querySelectorAll('.variant-option').forEach(button=>button.addEventListener('click',()=>{$('#model-select').value=button.dataset.variant;build();}));
document.querySelectorAll('#color-upper,#color-midsole,#color-outsole').forEach(input=>input.addEventListener('input',()=>{updatePartColors();saveDraft();setPreviewMode('3d');}));
document.querySelectorAll('.camera-view').forEach(button=>button.addEventListener('click',()=>setCameraView(button.dataset.camera)));
document.querySelectorAll('.mode-button').forEach(button=>button.addEventListener('click',()=>setPreviewMode(button.dataset.mode)));
document.querySelectorAll('.step-button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.step-button').forEach(x=>x.classList.toggle('active',x===b));document.querySelector('#panel-'+b.dataset.section)?.scrollIntoView({behavior:'smooth',block:'start'});}));
document.querySelectorAll('.gallery-thumb').forEach(b=>b.addEventListener('click',()=>{
  const view=b.dataset.gallery;
  if(view!=='heel'){$('#model-select').value=view;build();}
  setPreviewMode('photo');
  showProductView(view);
}));
$('#fullscreen').addEventListener('click',async()=>{if(!document.fullscreenElement)await frame.requestFullscreen?.();else await document.exitFullscreen?.();});
$('#download-spec').addEventListener('click',exportStl);$('#export-top').addEventListener('click',exportStl);

export {shoe,controls,camera};
