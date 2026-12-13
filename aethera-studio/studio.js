import * as T from "three";
import {GLTFLoader} from "./vendor/loaders/GLTFLoader.js";
(async function studio(T, GLTFLoader) {
  const $=id=>document.getElementById(id);
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const mix=(a,b,t)=>a+(b-a)*t;
  const height=(x,z)=>1.4*Math.sin(x*.066)*Math.cos(z*.051)+.42*Math.sin(x*.21+z*.12)+.18*Math.cos(z*.35-x*.11)+.0045*Math.pow(Math.max(0,Math.abs(x)-28),2);
  const pathX=z=>3.2*Math.sin(z*.038);
  const pathFactor=(x,z)=>Math.max(0,1-Math.abs(x-pathX(z))/3.0);
  const ground=(x,z)=>height(x,z)-.13*pathFactor(x,z);
  let seed=726121;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const loader=new GLTFLoader();
  const scene=new T.Scene();
  scene.background=new T.Color(0x9cbdce);
  scene.fog=new T.FogExp2(0xa6c0c8,.0085);
  const renderer=new T.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.05;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const container=$("viewport");
  container.append(renderer.domElement);
  const camera=new T.PerspectiveCamera(54,1,.08,220);
  scene.add(new T.HemisphereLight(0xd5ecff,0x6a7050,2.1));
  const sun=new T.DirectionalLight(0xffe6bc,2.7);sun.position.set(-25,40,18);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:.5,far:100});sun.shadow.normalBias=.035;sun.shadow.bias=-.0002;
  scene.add(sun,sun.target);
  const canvas=document.createElement("canvas");canvas.width=canvas.height=256;
  const ctx=canvas.getContext("2d");ctx.fillStyle="#a5a18e";ctx.fillRect(0,0,256,256);
  for(let i=0;i<18000;i++){let c=rand();ctx.fillStyle=`rgba(${c>.5?"240,233,203":"51,47,37"},${.025+rand()*.16})`;ctx.fillRect(rand()*256,rand()*256,1+rand()*4,1+rand()*3)}
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(28,28);tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const terrain=new T.PlaneGeometry(150,150,180,180);terrain.rotateX(-Math.PI/2);
  const pos=terrain.attributes.position,colors=new Float32Array(pos.count*3);
  const meadow=new T.Color("#78924b"),dry=new T.Color("#b5aa7d"),dark=new T.Color("#465d35"),c=new T.Color();
  for(let i=0;i<pos.count;i++){let x=pos.getX(i),z=pos.getZ(i);pos.setY(i,ground(x,z));let n=.5+.3*Math.sin(x*.13+z*.17)+.18*Math.cos(z*.44-x*.38);c.copy(dark).lerp(meadow,clamp(n,.15,1)).lerp(dry,pathFactor(x,z)*.92);colors.set([c.r,c.g,c.b],i*3)}
  terrain.setAttribute("color",new T.BufferAttribute(colors,3));terrain.computeVertexNormals();
  const land=new T.Mesh(terrain,new T.MeshStandardMaterial({vertexColors:true,map:tex,roughness:.96}));land.receiveShadow=true;scene.add(land);
  // Fine, tapered grass blades, instanced in patches. No geometric human placeholder.
  const blades=new T.BufferGeometry();
  blades.setAttribute("position",new T.Float32BufferAttribute([-.045,0,0,.045,0,0,.022,.28,.012,-.045,0,0,.022,.28,.012,-.009,.28,.018,-.009,.28,.018,.022,.28,.012,.05,.47,.045],3));
  blades.computeVertexNormals();
  const grassMat=new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:.95});
  const isTouch=matchMedia("(pointer:coarse)").matches;
  const grass=new T.InstancedMesh(blades,grassMat,isTouch?4800:10500);
  const dummy=new T.Object3D();
  const tint=new T.Color();
  let gi=0;
  while(gi<grass.count){let x=(rand()-.5)*88,z=(rand()-.5)*88;if(pathFactor(x,z)>.16||rand()<.13)continue;dummy.position.set(x,ground(x,z)-.025,z);dummy.rotation.set(.08*(rand()-.5),rand()*Math.PI*2,.24*(rand()-.5));dummy.scale.set(.65+rand()*.95,.43+rand()*1.25,1);dummy.updateMatrix();grass.setMatrixAt(gi,dummy.matrix);tint.setHSL(.23+rand()*.065,.35+rand()*.2,.25+rand()*.19);grass.setColorAt(gi,tint);gi++}
  grass.instanceMatrix.needsUpdate=true;grass.instanceColor.needsUpdate=true;grass.receiveShadow=true;scene.add(grass);
  const world=new T.Group();scene.add(world);
  const actor=new T.Group();scene.add(actor);
  const anchor=new T.Vector3(0,0,5),velocity=new T.Vector3(),desired=new T.Vector3(),eye=new T.Vector3(0,4,11),target=new T.Vector3();
  const pointer={x:0,y:0,id:null};const keys=new Set();
  let yaw=0,pitch=.32,distance=6.5,model=null,mixer=null,actions=[],current=null,hasPlayer=false,forward=0,mode="auto",sprint=false,animating=true,loadSerial=0;
  let foxMixer=null;
  function status(s,error=false){$("status").textContent=s;$("status").classList.toggle("error",error)}
  function stats(s){$("details").textContent=s}
  function resize(){const w=container.clientWidth,h=container.clientHeight;renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,isTouch?1.35:1.75));renderer.setSize(Math.max(1,w),Math.max(1,h),false);camera.aspect=Math.max(1,w)/Math.max(1,h);camera.updateProjectionMatrix()}
  window.addEventListener("resize",resize);resize();
  function normalize(obj,size){obj.updateMatrixWorld(true);const box=new T.Box3().setFromObject(obj);const s=box.getSize(new T.Vector3());if(!Number.isFinite(s.y)||s.y<.00001)throw Error("Modell hat keine verwertbare Größe");obj.scale.multiplyScalar(size/s.y);obj.updateMatrixWorld(true);const b=new T.Box3().setFromObject(obj);const center=b.getCenter(new T.Vector3());obj.position.x-=center.x;obj.position.y-=b.min.y;obj.position.z-=center.z;obj.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true}});}
  function inspect(g){let tris=0,meshes=0,skins=0;const mats=new Set(),textures=new Set(),bones=new Set();g.scene.traverse(n=>{if(n.isMesh){meshes++;let geom=n.geometry;tris+=(geom.index?.count||geom.attributes.position?.count||0)/3;for(const m of Array.isArray(n.material)?n.material:[n.material]){if(!m)continue;mats.add(m.uuid);for(const v of Object.values(m))if(v?.isTexture)textures.add(v.uuid)}}if(n.isSkinnedMesh){skins++;for(const b of n.skeleton.bones)bones.add(b.uuid)}});return {tris:Math.round(tris),meshes,skins,bones:bones.size,materials:mats.size,textures:textures.size,clips:g.animations.length}}
  function findClip(re){return actions.find(a=>re.test(a.getClip().name.toLowerCase()))||null}
  function play(action,fade=.18){if(!action||action===current)return;action.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();if(current)current.crossFadeTo(action,fade,false);current=action}
  function cleanup(obj){const gs=new Set(),ms=new Set(),ts=new Set();obj.traverse(n=>{if(n.geometry)gs.add(n.geometry);if(n.material)for(const m of Array.isArray(n.material)?n.material:[n.material]){if(!m)continue;ms.add(m);for(const v of Object.values(m))if(v?.isTexture)ts.add(v)}});for(const x of gs)x.dispose();for(const x of ms)x.dispose();for(const x of ts)x.dispose()}
  async function importGLB(file){const serial=++loadSerial;status("Prüfe "+file.name+" …");try{if(file.size>35*1024*1024)throw Error("Datei größer als 35 MB – zuerst für Mobilgeräte optimieren");const data=await file.arrayBuffer();const dv=new DataView(data);if(data.byteLength<20||dv.getUint32(0,true)!==0x46546c67||dv.getUint32(4,true)!==2||dv.getUint32(8,true)!==data.byteLength)throw Error("Keine gültige GLB-2.0-Datei");const gltf=await loader.parseAsync(data,"");if(serial!==loadSerial){cleanup(gltf.scene);return}const q=inspect(gltf);if(q.meshes===0)throw Error("Kein Mesh enthalten");normalize(gltf.scene,1.82);
  if(model){mixer?.stopAllAction();actor.remove(model);cleanup(model)}model=gltf.scene;actor.add(model);mixer=new T.AnimationMixer(model);actions=gltf.animations.map(a=>mixer.clipAction(a));current=null;mode="auto";
  $("clips").replaceChildren(new Option("Automatische Bewegung","auto"),...gltf.animations.map((a,i)=>new Option(a.name||"Clip "+(i+1),String(i))));
  const idle=findClip(/idle|stand|rest/),walk=findClip(/walk/),run=findClip(/run|sprint|jog/);
  const ok=q.skins>0&&q.textures>0&&!!idle&&!!walk&&!!run;
  hasPlayer=!!idle&&!!walk&&!!run&&q.skins>0;play(idle||actions[0]);
  stats(`${q.tris.toLocaleString("de-DE")} Dreiecke · ${q.bones} Bones · ${q.textures} Texturen · ${q.clips} Clips · ${q.skins} Skin-Meshes`);
  $("mode").textContent=hasPlayer?"Importiertes Modell – Bewegungstest":"Importiertes Modell – Stand-/Clipprüfung";
  $("quality").textContent=(ok?"Grundprüfung bestanden":"Noch nicht produktionsreif: Skin, Texturen sowie Idle/Walk/Run erforderlich.")+(q.tris>100000?" Hohe Geometriekosten für Mobilgeräte.":"")+" Sichtprüfung und Root-Motion-Abgleich bleiben erforderlich.";
  status("GLB lokal geladen. Keine Datei wurde hochgeladen.");
  }catch(e){if(serial===loadSerial)status("Importfehler: "+e.message,true)}}
  $("file").addEventListener("change",e=>{if(e.target.files[0])importGLB(e.target.files[0]);e.target.value=""});
  $("clips").addEventListener("change",e=>{mode=e.target.value;if(mode!=="auto")play(actions[Number(mode)]);else play(findClip(/idle|stand|rest/)||actions[0])});
  $("flip").addEventListener("click",()=>{forward=(forward+Math.PI)%(Math.PI*2);if(model)model.rotation.y=forward});
  $("reset").addEventListener("click",()=>{anchor.set(0,0,5);velocity.set(0,0,0);yaw=0;pitch=.32;distance=6.5});
  const pad=$("pad"),knob=$("knob");function padMove(e){const r=pad.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,lim=r.width*.32,l=Math.hypot(dx,dy),k=l>lim?lim/l:1;pointer.x=dx*k/lim;pointer.y=dy*k/lim;knob.style.transform=`translate(${dx*k}px,${dy*k}px)`;}
  pad.onpointerdown=e=>{if(pointer.id!==null)return;pointer.id=e.pointerId;pad.setPointerCapture(e.pointerId);padMove(e)};
  pad.onpointermove=e=>{if(e.pointerId===pointer.id)padMove(e)};
  function padEnd(e){if(e.pointerId!==pointer.id)return;pointer.id=null;pointer.x=pointer.y=0;knob.style.transform=""}
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=padEnd;
  let orbit=null;
  renderer.domElement.onpointerdown=e=>{if(orbit!==null)return;orbit={id:e.pointerId,x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId)};
  renderer.domElement.onpointermove=e=>{if(orbit?.id!==e.pointerId)return;yaw-=(e.clientX-orbit.x)*.006;pitch=clamp(pitch+(e.clientY-orbit.y)*.005,.06,1.05);orbit.x=e.clientX;orbit.y=e.clientY};
  renderer.domElement.onpointerup=renderer.domElement.onpointercancel=renderer.domElement.onlostpointercapture=e=>{if(orbit?.id===e.pointerId)orbit=null};
  renderer.domElement.addEventListener("wheel",e=>{e.preventDefault();distance=clamp(distance+e.deltaY*.005,2.5,12)},{passive:false});
  const sprintButton=$("sprint");sprintButton.onpointerdown=e=>{sprintButton.setPointerCapture(e.pointerId);sprint=true};sprintButton.onpointerup=sprintButton.onpointercancel=sprintButton.onlostpointercapture=()=>sprint=false;
  window.addEventListener("keydown",e=>{if(/^(Key[WASD]|Arrow(Up|Down|Left|Right)|ShiftLeft|ShiftRight)$/.test(e.code)){keys.add(e.code);e.preventDefault()}});
  window.addEventListener("keyup",e=>keys.delete(e.code));window.addEventListener("blur",()=>{keys.clear();pointer.x=pointer.y=0;pointer.id=null;knob.style.transform="";sprint=false;orbit=null});
  async function loadFox(){try{const resp=await fetch("./assets/fox.glb.base64");if(!resp.ok)throw Error("Testdatei nicht erreichbar");const binary=atob((await resp.text()).replace(/\s/g,""));const bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));const g=await loader.parseAsync(bytes.buffer,"");normalize(g.scene,.67);const fox=new T.Group();fox.add(g.scene);fox.position.set(3.2,ground(3.2,0),0);fox.rotation.y=-.7;world.add(fox);foxMixer=new T.AnimationMixer(g.scene);const a=g.animations.find(c=>/survey/i.test(c.name))||g.animations[0];if(a)foxMixer.clipAction(a).play();$("fox").textContent="Testtier geladen · "+g.animations.length+" Animationen";}catch(e){$("fox").textContent="Testtier konnte nicht geladen werden: "+e.message}}
  loadFox();
  actor.rotation.y=0;let previous=performance.now(),fps=60,accum=0,frameCount=0,frameTimer=0;
  function frame(now){if(!animating)return;const dt=Math.min(.05,Math.max(0,(now-previous)/1000));previous=now;
  let x=pointer.x+(keys.has("KeyD")||keys.has("ArrowRight")?1:0)-(keys.has("KeyA")||keys.has("ArrowLeft")?1:0);
  let z=pointer.y+(keys.has("KeyS")||keys.has("ArrowDown")?1:0)-(keys.has("KeyW")||keys.has("ArrowUp")?1:0);
  let len=Math.hypot(x,z);if(len>1){x/=len;z/=len;len=1}
  const running=sprint||keys.has("ShiftLeft")||keys.has("ShiftRight");
  const speed=running?5.0:2.5;
  desired.set(x*Math.cos(yaw)+z*Math.sin(yaw),0,-x*Math.sin(yaw)+z*Math.cos(yaw)).multiplyScalar(speed);
  // If a non-rigged model is being inspected, do not slide it around as a player.
  if(model&&(!hasPlayer||mode!=="auto"))desired.set(0,0,0);
  velocity.lerp(desired,1-Math.exp(-dt*(len>.05?13:19)));
  anchor.addScaledVector(velocity,dt);anchor.x=clamp(anchor.x,-35,35);anchor.z=clamp(anchor.z,-35,35);anchor.y=ground(anchor.x,anchor.z);
  actor.position.copy(anchor);
  if(velocity.lengthSq()>.022){let angle=Math.atan2(velocity.x,velocity.z),delta=Math.atan2(Math.sin(angle-actor.rotation.y),Math.cos(angle-actor.rotation.y));actor.rotation.y+=delta*(1-Math.exp(-dt*15))}
  if(model){model.rotation.y=forward;if(mode==="auto"&&hasPlayer){let a=velocity.length()<.10?findClip(/idle|stand|rest/):running&&velocity.length()>2.9?findClip(/run|sprint|jog/):findClip(/walk/);play(a);if(current&&velocity.length()>.1)current.setEffectiveTimeScale(clamp(velocity.length()/(running?4.8:2.4),.45,1.35))}}
  mixer?.update(dt);foxMixer?.update(dt);
  target.set(anchor.x,anchor.y+(model?1.32:1.05),anchor.z);
  const flat=distance*Math.cos(pitch);const want=new T.Vector3(target.x+Math.sin(yaw)*flat,target.y+Math.sin(pitch)*distance,target.z+Math.cos(yaw)*flat);
  // Keep the camera above the actual terrain along the line of sight.
  for(let i=1;i<=12;i++){const t=i/12,xx=mix(target.x,want.x,t),zz=mix(target.z,want.z,t),yy=mix(target.y,want.y,t),min=ground(xx,zz)+.33;if(yy<min)want.y+=(min-yy)/t}
  eye.lerp(want,1-Math.exp(-dt*12));eye.y=Math.max(eye.y,ground(eye.x,eye.z)+.35);camera.position.copy(eye);camera.lookAt(target);
  sun.target.position.set(anchor.x,anchor.y,anchor.z);sun.position.set(anchor.x-25,anchor.y+40,anchor.z+18);
  renderer.render(scene,camera);frameCount++;frameTimer+=dt;if(frameTimer>.75){fps=Math.round(frameCount/frameTimer);$("fps").textContent=fps+" FPS · "+renderer.info.render.triangles.toLocaleString("de-DE")+" sichtbare Dreiecke";frameCount=0;frameTimer=0}requestAnimationFrame(frame)}
  renderer.domElement.addEventListener("webglcontextlost",e=>{e.preventDefault();animating=false;status("Grafikkontext verloren. Bitte Seite neu laden.",true)});
  $("mode").textContent="Freie Kamerafahrt · kein Menzo-Modell geladen";status("3D-Umgebung gestartet. Wischen zum Drehen, Joystick zum Bewegen.");
  requestAnimationFrame(frame);
})(T,GLTFLoader).catch(e=>{document.getElementById("status").textContent="3D-Start fehlgeschlagen: "+e.message;document.getElementById("status").classList.add("error")});
