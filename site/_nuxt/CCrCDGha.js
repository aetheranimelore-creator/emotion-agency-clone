import{cV as u,cW as M,cX as P,cY as g,cZ as L,c_ as X,c$ as Q,d0 as Y,d1 as N,d2 as G,d3 as U,d4 as T,d5 as A,d6 as q,d7 as b,d8 as O,d9 as _,da as J}from"./Co_V0OD2.js";class D{m_w=123456789;m_z=987654321;mask=4294967295;constructor(e){this.m_w=123456789+e&this.mask,this.m_z=987654321-e&this.mask}random(e=1,t=0){this.m_z=36969*(this.m_z&65535)+(this.m_z>>16)&this.mask,this.m_w=18e3*(this.m_w&65535)+(this.m_w>>16)&this.mask;let n=(this.m_z<<16)+(this.m_w&65535)>>>0;return n/=4294967296,(e-t)*n+t}}class W{origin;orientation;length;radius;level;sectionCount;segmentCount;constructor(e=new u,t=new M,n=0,r=0,i=0,s=0,o=0){this.origin=e.clone(),this.orientation=t.clone(),this.length=n,this.radius=r,this.level=i,this.sectionCount=s,this.segmentCount=o}}const Z={Birch:"birch",Oak:"oak",Pine:"pine",Willow:"willow"},R={Single:"single",Double:"double"},$={Ash:"ash",Aspen:"aspen",Pine:"pine",Oak:"oak"},z={Deciduous:"deciduous",Evergreen:"evergreen"};function K(l){return new ee(l).run()}class ee{rng;leafRng;options;branchQueue=[];branches={verts:[],normals:[],indices:[],uvs:[]};leaves={verts:[],indices:[],uvs:[],windPhase:[],colors:[]};constructor(e){this.options=e,this.rng=new D(e.seed),this.leafRng=new D(e.seed+1)}run(){for(this.branchQueue.push(new W(new u,new M,this.options.branch.length[0],this.options.branch.radius[0],0,this.options.branch.sections[0],this.options.branch.segments[0]));this.branchQueue.length>0;){const e=this.branchQueue.shift();this.generateBranch(e)}return{branches:{position:new Float32Array(this.branches.verts),normal:new Float32Array(this.branches.normals),uv:new Float32Array(this.branches.uvs),index:new Uint16Array(this.branches.indices)},leaves:{position:new Float32Array(this.leaves.verts),uv:new Float32Array(this.leaves.uvs),index:new Uint16Array(this.leaves.indices),windPhase:new Float32Array(this.leaves.windPhase),color:new Float32Array(this.leaves.colors)}}}generateBranch(e){const t=this.branches.verts.length/3,n=e.orientation.clone(),r=e.origin.clone(),i=e.length/e.sectionCount/(this.options.type==="Deciduous"?this.options.branch.levels-1:1),s=[];for(let o=0;o<=e.sectionCount;o++){let a=e.radius;o===e.sectionCount&&e.level===this.options.branch.levels?a=.001:this.options.type===z.Deciduous?a*=1-this.options.branch.taper[e.level]*(o/e.sectionCount):this.options.type===z.Evergreen&&(a*=1-o/e.sectionCount);let c;for(let p=0;p<e.segmentCount;p++){const m=2*Math.PI*p/e.segmentCount,f=new u(Math.cos(m),0,Math.sin(m)).multiplyScalar(a).applyEuler(n).add(r),h=new u(Math.cos(m),0,Math.sin(m)).applyEuler(n).normalize(),x=new P(p/e.segmentCount,o%2===0?0:1);this.branches.verts.push(...Object.values(f)),this.branches.normals.push(...Object.values(h)),this.branches.uvs.push(...Object.values(x)),p===0&&(c={vertex:f,normal:h,uv:x})}this.branches.verts.push(...Object.values(c.vertex)),this.branches.normals.push(...Object.values(c.normal)),this.branches.uvs.push(1,c.uv.y),s.push({origin:r.clone(),orientation:n.clone(),radius:a}),r.add(new u(0,i,0).applyEuler(n));const d=Math.max(1,1/Math.sqrt(a))*this.options.branch.gnarliness[e.level];n.x+=this.rng.random(d,-d),n.z+=this.rng.random(d,-d);const v=new g().setFromEuler(n),w=new g().setFromAxisAngle(new u(0,1,0),this.options.branch.twist[e.level]),y=new g().setFromUnitVectors(new u(0,1,0),new u().copy(this.options.branch.force.direction));if(v.multiply(w),v.rotateTowards(y,this.options.branch.force.strength/a),this.options.trellis.enabled){const p=this.calculateTrellisForce(r,a);if(p){const m=new g().setFromUnitVectors(new u(0,1,0),p.direction);v.rotateTowards(m,p.strength)}}n.setFromQuaternion(v)}if(this.generateBranchIndices(t,e),this.options.type==="deciduous"){const o=s[s.length-1];e.level<this.options.branch.levels?this.branchQueue.push(new W(o.origin,o.orientation,this.options.branch.length[e.level+1],o.radius,e.level+1,e.sectionCount,e.segmentCount)):this.generateLeaf(o.origin,o.orientation)}e.level===this.options.branch.levels?this.generateLeaves(s):e.level<this.options.branch.levels&&this.generateChildBranches(this.options.branch.children[e.level],e.level+1,s)}generateChildBranches(e,t,n){const r=this.rng.random();for(let i=0;i<e;i++){const s=this.rng.random(1,this.options.branch.start[t]),o=Math.floor(s*(n.length-1)),a=n[o];let c;o===n.length-1?c=a:c=n[o+1];const d=(s-o/(n.length-1))/(1/(n.length-1)),v=new u().lerpVectors(a.origin,c.origin,d),w=this.options.branch.radius[t]*((1-d)*a.radius+d*c.radius),y=new g().setFromEuler(a.orientation),p=new g().setFromEuler(c.orientation),m=new M().setFromQuaternion(p.slerp(y,d)),f=2*Math.PI*(r+i/e),h=new g().setFromAxisAngle(new u(1,0,0),this.options.branch.angle[t]/(180/Math.PI)),x=new g().setFromAxisAngle(new u(0,1,0),f),C=new g().setFromEuler(m),I=new M().setFromQuaternion(C.multiply(x.multiply(h))),H=this.options.branch.length[t]*(this.options.type===z.Evergreen?1-s:1);this.branchQueue.push(new W(v,I,H,w,t,this.options.branch.sections[t],this.options.branch.segments[t]))}}generateLeaves(e){const t=this.rng.random();for(let n=0;n<this.options.leaves.count;n++){const r=this.rng.random(1,this.options.leaves.start),i=Math.floor(r*(e.length-1)),s=e[i];let o;i===e.length-1?o=s:o=e[i+1];const a=(r-i/(e.length-1))/(1/(e.length-1)),c=new u().lerpVectors(s.origin,o.origin,a),d=new g().setFromEuler(s.orientation),v=new g().setFromEuler(o.orientation),w=new M().setFromQuaternion(v.slerp(d,a)),y=2*Math.PI*(t+n/this.options.leaves.count),p=new g().setFromAxisAngle(new u(1,0,0),this.options.leaves.angle/(180/Math.PI)),m=new g().setFromAxisAngle(new u(0,1,0),y),f=new g().setFromEuler(w),h=new M().setFromQuaternion(f.multiply(m.multiply(p)));this.generateLeaf(c,h)}}generateLeaf(e,t){let n=this.leaves.verts.length/3;const r=this.options.leaves.size*(1+this.rng.random(this.options.leaves.sizeVariance,-this.options.leaves.sizeVariance)),i=r,s=r,o=this.options.leaves.rotationJitter,a=new M(this.leafRng.random(o,-o),this.leafRng.random(o*3,-o*3),this.leafRng.random(o,-o)),c=this.leafRng.random(),d=this.options.leaves.colorVariance,v=this.leafRng.random(),w=this.leafRng.random(),y=1-d*.5+v*d,p=[y*(1+(w-.5)*d*.4),y*(1-(w-.5)*d*.3),y*(1+(w-.5)*d*.5)],m=f=>{const h=[new u(-i/2,s,0),new u(-i/2,0,0),new u(i/2,0,0),new u(i/2,s,0)].map(x=>x.applyEuler(new M(0,f,0)).applyEuler(a).applyEuler(t).add(e));this.leaves.verts.push(h[0].x,h[0].y,h[0].z,h[1].x,h[1].y,h[1].z,h[2].x,h[2].y,h[2].z,h[3].x,h[3].y,h[3].z),this.leaves.uvs.push(0,1,0,0,1,0,1,1),this.leaves.indices.push(n,n+1,n+2,n,n+2,n+3);for(let x=0;x<4;x++)this.leaves.windPhase.push(c),this.leaves.colors.push(p[0],p[1],p[2]);n+=4};m(0),this.options.leaves.billboard===R.Double&&m(Math.PI/2)}generateBranchIndices(e,t){let n,r,i,s;const o=t.segmentCount+1;for(let a=0;a<t.sectionCount;a++)for(let c=0;c<t.segmentCount;c++)n=e+a*o+c,r=e+a*o+(c+1),i=n+o,s=r+o,this.branches.indices.push(n,i,r,r,i,s)}getNearestTrellisPoint(e){const t=this.options.trellis,n=t.position.x,r=t.position.y,i=t.position.z,s=n-t.width/2,o=n+t.width/2,a=r,c=r+t.height,d=Math.max(s,Math.min(o,e.x)),v=Math.max(a,Math.min(c,e.y)),w=Math.round((v-a)/t.spacing)*t.spacing+a,y=Math.max(a,Math.min(c,w)),p=Math.round((d-s)/t.spacing)*t.spacing+s,m=Math.max(s,Math.min(o,p)),f=new u(d,y,i),h=new u(m,v,i),x=e.distanceTo(f),C=e.distanceTo(h);return x<C?f:h}calculateTrellisForce(e,t){const n=this.options.trellis,r=this.getNearestTrellisPoint(e),i=e.distanceTo(r);if(i>n.force.maxDistance||i<.001)return null;const s=new u().subVectors(r,e).normalize(),o=1-Math.pow(i/n.force.maxDistance,n.force.falloff),a=n.force.strength*o/t;return{direction:s,strength:a}}}class E{seed=0;type=z.Deciduous;bark={type:Z.Oak,tint:16777215,flatShading:!1,textured:!0,textureScale:{x:1,y:1}};branch={levels:3,angle:{1:70,2:60,3:60},children:{0:7,1:7,2:5},force:{direction:{x:0,y:1,z:0},strength:.01},gnarliness:{0:.15,1:.2,2:.3,3:.02},length:{0:20,1:20,2:10,3:1},radius:{0:1.5,1:.7,2:.7,3:.7},sections:{0:12,1:10,2:8,3:6},segments:{0:8,1:6,2:4,3:3},start:{1:.4,2:.3,3:.3},taper:{0:.7,1:.7,2:.7,3:.7},twist:{0:0,1:0,2:0,3:0}};leaves={type:$.Oak,billboard:R.Double,angle:10,count:1,start:0,size:2.5,sizeVariance:.7,tint:16777215,alphaTest:.5,rotationJitter:0,colorVariance:0};wind={scale:8,frequency:.6,branchAmplitude:.5,canopyAmplitude:.35,flutterAmplitude:.25,flutterFrequency:3};trellis={enabled:!1,position:{x:0,y:0,z:-2},width:10,height:20,spacing:2,force:{strength:.02,maxDistance:3,falloff:1},cylinderRadius:.05,visible:!0,color:9127187};copy(e,t=this){for(const n in e)Object.prototype.hasOwnProperty.call(e,n)&&Object.prototype.hasOwnProperty.call(t,n)&&(typeof e[n]=="object"&&e[n]!==null?this.copy(e[n],t[n]):t[n]=e[n])}}const te=35729,ne="deciduous",se={type:"oak",tint:16774097,flatShading:!1,textured:!0,textureScale:{x:1,y:10}},ie={levels:3,angle:{1:54,2:58,3:32},children:{0:6,1:4,2:3},force:{direction:{x:0,y:1,z:0},strength:-.01},gnarliness:{0:0,1:-.1,2:-.15,3:.09},length:{0:37.24,1:11.08,2:12.39,3:7.16},radius:{0:1.41,1:.9,2:.69,3:1.19},sections:{0:8,1:6,2:3,3:1},segments:{0:7,1:5,2:3,3:3},start:{1:.49,2:.06,3:.12},taper:{0:.73,1:.42,2:.69,3:.75},twist:{0:-.23,1:.42,2:0,3:0}},oe={type:"oak",billboard:"double",angle:42,count:18,start:.16,size:2.5,sizeVariance:.7,tint:14013901,alphaTest:.5},re={enabled:!1},ae={seed:te,type:ne,bark:se,branch:ie,leaves:oe,trellis:re},le={"Oak Medium":ae};function ce(l){const e=le[l];return e?structuredClone(e):new E}const he=""+new URL("oak_ao_1k.Ckw69VRr.ktx2",import.meta.url).href,ue=""+new URL("oak_color_1k.X86cJ5CF.ktx2",import.meta.url).href,de=""+new URL("oak_normal_1k.CeTw_IV2.ktx2",import.meta.url).href,pe=""+new URL("aspen_color.Cpgr1Q0w.png",import.meta.url).href,me=new X,B=[],ye=()=>Promise.all(B).then(()=>{}),ve=l=>{const e=new Y([],1,1);return B.push(new Promise(t=>{N().load(l,n=>{const{wrapS:r,wrapT:i}=e,{x:s,y:o}=e.repeat;e.copy(n),e.wrapS=r,e.wrapT=i,e.repeat.set(s,o),e.needsUpdate=!0,t()},void 0,()=>t())})),e},j=(l,e=!0)=>{if(l.endsWith(".ktx2"))return ve(l);let t;return B.push(new Promise(n=>{t=me.load(l,()=>n(),void 0,()=>n())})),t.premultiplyAlpha=!0,e&&(t.colorSpace=Q),t},F={bark:{oak:{ao:he,color:ue,normal:de}},leaves:{aspen:pe}},S={bark:{},leaves:{}};function k(l,e,t={x:1,y:1}){if(!F.bark[l])throw new Error(`tree generator: bark "${l}" is stripped from the bundle, re-add its imports in generator/textures.ts`);S.bark[l]=S.bark[l]??{},S.bark[l][e]||(S.bark[l][e]=j(F.bark[l][e],e==="color"));const n=S.bark[l][e];return n.wrapS=L,n.wrapT=L,n.repeat.x=t.x,n.repeat.y=1/t.y,n}function fe(l){if(!F.leaves[l])throw new Error(`tree generator: leaf "${l}" is stripped from the bundle, re-add its imports in generator/textures.ts`);return S.leaves[l]||(S.leaves[l]=j(F.leaves[l])),S.leaves[l]}class ge extends G{options;material;hCylinderGeo;vCylinderGeo;constructor(e){super(),this.name="Trellis",this.options=e,this.material=null,this.hCylinderGeo=null,this.vCylinderGeo=null}generate(){const e=this.options;this.dispose(),this.material=new U({color:e.color,roughness:.8}),this.hCylinderGeo=new T(e.cylinderRadius,e.cylinderRadius,e.width,8),this.hCylinderGeo.rotateZ(Math.PI/2),this.vCylinderGeo=new T(e.cylinderRadius,e.cylinderRadius,e.height,8);const t=Math.floor(e.height/e.spacing)+1;for(let r=0;r<t;r++){const i=r*e.spacing,s=new A(this.hCylinderGeo,this.material);s.position.set(e.position.x,e.position.y+i,e.position.z),this.add(s)}const n=Math.floor(e.width/e.spacing)+1;for(let r=0;r<n;r++){const i=-e.width/2+r*e.spacing,s=new A(this.vCylinderGeo,this.material);s.position.set(e.position.x+i,e.position.y+e.height/2,e.position.z),this.add(s)}}getNearestPoint(e){const t=this.options,n=t.position.x,r=t.position.y,i=t.position.z,s=n-t.width/2,o=n+t.width/2,a=r,c=r+t.height,d=Math.max(s,Math.min(o,e.x)),v=Math.max(a,Math.min(c,e.y)),w=Math.round((v-a)/t.spacing)*t.spacing+a,y=Math.max(a,Math.min(c,w)),p=Math.round((d-s)/t.spacing)*t.spacing+s,m=Math.max(s,Math.min(o,p)),f=new u(d,y,i),h=new u(m,v,i),x=e.distanceTo(f),C=e.distanceTo(h);return x<C?f:h}dispose(){this.children.forEach(e=>{e.geometry&&(e.geometry=null)}),this.clear(),this.hCylinderGeo&&(this.hCylinderGeo.dispose(),this.hCylinderGeo=null),this.vCylinderGeo&&(this.vCylinderGeo.dispose(),this.vCylinderGeo=null),this.material&&(this.material.dispose(),this.material=null)}}const V=`
// GLSL Simplex Noise 3D
// Source: https://github.com/ashima/webgl-noise

vec3 mod289(vec3 x) {
  return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec4 mod289(vec4 x) {
  return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec4 permute(vec4 x) {
  return mod289(((x*34.0)+1.0)*x);
}

vec4 taylorInvSqrt(vec4 r) {
  return 1.79284291400159 - 0.85373472095314 * r;
}

float simplex3(vec3 v) {
  const vec2  C = vec2(1.0/6.0, 1.0/3.0);
  const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i  = floor(v + dot(v, C.yyy) );
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min( g.xyz, l.zxy );
  vec3 i2 = max( g.xyz, l.zxy );

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289(i);
  vec4 p = permute( permute( permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0 ))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));

  float n_ = 0.142857142857;
  vec3  ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_ );

  vec4 x = x_ *ns.x + ns.yyyy;
  vec4 y = y_ *ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4( x.xy, y.xy );
  vec4 b1 = vec4( x.zw, y.zw );

  vec4 s0 = floor(b0)*2.0 + 1.0;
  vec4 s1 = floor(b1)*2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
  vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;

  vec3 g0 = vec3(a0.xy,h.x);
  vec3 g1 = vec3(a0.zw,h.y);
  vec3 g2 = vec3(a1.xy,h.z);
  vec3 g3 = vec3(a1.zw,h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(g0,g0), dot(g1,g1), dot(g2,g2), dot(g3,g3)));
  g0 *= norm.x;
  g1 *= norm.y;
  g2 *= norm.z;
  g3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot( m*m, vec4( dot(g0,x0), dot(g1,x1),
                                dot(g2,x2), dot(g3,x3) ) );
}

// Spatially-varying sway along the wind direction. Sampling the noise at the
// UNDISPLACED position keeps every consumer (bark, leaves, glow) in the same
// wind field, so nothing detaches.
vec3 treeSway(vec3 pos, vec2 dir, float strength, float t, float freq, float scale, float amp) {
  float windOffset = 6.2831853 * simplex3(pos / scale);
  float sway = 0.5 * sin(t * freq + windOffset)
             + 0.3 * sin(2.0 * t * freq + 1.3 * windOffset)
             + 0.2 * sin(5.0 * t * freq + 1.5 * windOffset);
  vec3 d = normalize(vec3(dir.x, 0.25 * sin(windOffset), dir.y));
  return d * (sway * strength * amp);
}

// High-frequency per-leaf shiver, decorrelated by the leaf's random phase
float leafFlutter(float t, float phase, float freq) {
  float ph = phase * 6.2831853;
  return sin(t * (freq + phase * 2.0) + ph) * (0.6 + 0.4 * sin(t * 0.7 + ph * 1.7));
}
`;class xe extends G{options;branchesMesh;leavesMesh;trellisMesh;constructor(e=new E){super(),this.name="Tree",this.branchesMesh=new A,this.leavesMesh=new A,this.trellisMesh=null,this.add(this.branchesMesh),this.add(this.leavesMesh),this.options=e}update(e){const t=this.leavesMesh.material.userData.shader;t&&(t.uniforms.uTime.value=e);const n=this.branchesMesh.material.userData.shader;n&&(n.uniforms.uTime.value=e)}loadPreset(e){const t=ce(e);this.loadFromJson(t)}loadFromJson(e){this.options.copy(e),this.generate()}generate(){this.build(K(this.options))}build(e){this.createBranchesGeometry(e.branches),this.createLeavesGeometry(e.leaves),this.createTrellis()}createBranchesGeometry(e){const t=new q;t.setAttribute("position",new b(e.position,3)),t.setAttribute("normal",new b(e.normal,3)),t.setAttribute("uv",new b(e.uv,2)),t.setIndex(new b(e.index,1)),t.computeBoundingSphere();const n=new O({name:"branches",flatShading:this.options.bark.flatShading,color:new _(this.options.bark.tint)});this.options.bark.textured&&(n.aoMap=k(this.options.bark.type,"ao",this.options.bark.textureScale),n.map=k(this.options.bark.type,"color",this.options.bark.textureScale),n.normalMap=k(this.options.bark.type,"normal",this.options.bark.textureScale)),t.computeBoundingBox();const r=t.boundingBox.max.y,i=this.options.wind;n.onBeforeCompile=s=>{s.uniforms.uTime={value:0},s.uniforms.uWindDirection={value:new P(.85,.53)},s.uniforms.uWindStrength={value:1},s.uniforms.uWindSpeed={value:1},s.uniforms.uWindFrequency={value:i.frequency},s.uniforms.uWindScale={value:i.scale},s.uniforms.uBranchAmplitude={value:i.branchAmplitude},s.uniforms.uTreeHeight={value:r},s.vertexShader=`
        uniform float uTime;
        uniform vec2 uWindDirection;
        uniform float uWindStrength;
        uniform float uWindSpeed;
        uniform float uWindFrequency;
        uniform float uWindScale;
        uniform float uBranchAmplitude;
        uniform float uTreeHeight;
        `+s.vertexShader,s.vertexShader=s.vertexShader.replace("void main() {",V+`
        void main() {`),s.vertexShader=s.vertexShader.replace("#include <project_vertex>",`
        vec4 mvPosition = vec4(transformed, 1.0);

        float tW = uTime * uWindSpeed;
        float hFac = pow(clamp(position.y / uTreeHeight, 0.0, 1.0), 1.5);
        mvPosition.xyz += treeSway(position, uWindDirection, uWindStrength, tW, uWindFrequency, uWindScale, uBranchAmplitude) * hFac;

        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;
        `),n.userData.shader=s},this.branchesMesh.geometry.dispose(),this.branchesMesh.geometry=t,this.branchesMesh.material.dispose(),this.branchesMesh.material=n,this.branchesMesh.castShadow=!0,this.branchesMesh.receiveShadow=!0}createLeavesGeometry(e){const t=new q;t.setAttribute("position",new b(e.position,3)),t.setAttribute("uv",new b(e.uv,2)),t.setIndex(new b(e.index,1)),t.setAttribute("aWindPhase",new b(e.windPhase,1)),t.setAttribute("color",new b(e.color,3)),t.computeVertexNormals(),t.computeBoundingSphere(),this.branchesMesh.geometry.computeBoundingBox();const n=this.branchesMesh.geometry.boundingBox.max.y,r=new O({name:"leaves",map:fe(this.options.leaves.type),color:new _(this.options.leaves.tint),side:J,alphaTest:this.options.leaves.alphaTest,dithering:!0,vertexColors:this.options.leaves.colorVariance>0}),i=this.options.wind;r.onBeforeCompile=s=>{s.uniforms.uTime={value:0},s.uniforms.uWindDirection={value:new P(.85,.53)},s.uniforms.uWindStrength={value:1},s.uniforms.uWindSpeed={value:1},s.uniforms.uWindFrequency={value:i.frequency},s.uniforms.uWindScale={value:i.scale},s.uniforms.uBranchAmplitude={value:i.branchAmplitude},s.uniforms.uCanopyAmplitude={value:i.canopyAmplitude},s.uniforms.uFlutterAmplitude={value:i.flutterAmplitude},s.uniforms.uFlutterFrequency={value:i.flutterFrequency},s.uniforms.uTreeHeight={value:n},s.vertexShader=`
        uniform float uTime;
        uniform vec2 uWindDirection;
        uniform float uWindStrength;
        uniform float uWindSpeed;
        uniform float uWindFrequency;
        uniform float uWindScale;
        uniform float uBranchAmplitude;
        uniform float uCanopyAmplitude;
        uniform float uFlutterAmplitude;
        uniform float uFlutterFrequency;
        uniform float uTreeHeight;
        attribute float aWindPhase;
        `+s.vertexShader,s.vertexShader=s.vertexShader.replace("void main() {",V+`
        void main() {`),s.vertexShader=s.vertexShader.replace("#include <project_vertex>",`
        vec4 mvPosition = vec4(transformed, 1.0);

        float tW = uTime * uWindSpeed;
        float hFac = pow(clamp(position.y / uTreeHeight, 0.0, 1.0), 1.5);
        vec3 baseSway = treeSway(position, uWindDirection, uWindStrength, tW, uWindFrequency, uWindScale, uBranchAmplitude) * hFac;
        vec3 canopySway = treeSway(position, uWindDirection, uWindStrength, tW, uWindFrequency * 1.7, uWindScale * 0.35, uCanopyAmplitude) * uv.y;
        float fl = leafFlutter(tW, aWindPhase, uFlutterFrequency);
        vec3 flDir = normalize(vec3(sin(aWindPhase * 40.0), 0.5, cos(aWindPhase * 40.0)));
        mvPosition.xyz += baseSway + canopySway + flDir * (fl * uFlutterAmplitude * uWindStrength * uv.y);

        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;
        `),r.userData.shader=s},this.leavesMesh.geometry.dispose(),this.leavesMesh.geometry=t,this.leavesMesh.material.dispose(),this.leavesMesh.material=r,this.leavesMesh.castShadow=!0,this.leavesMesh.receiveShadow=!0}createTrellis(){this.trellisMesh&&(this.remove(this.trellisMesh),this.trellisMesh.dispose(),this.trellisMesh=null),this.options.trellis.enabled&&this.options.trellis.visible&&(this.trellisMesh=new ge(this.options.trellis),this.trellisMesh.generate(),this.add(this.trellisMesh))}}export{Z as BarkType,R as Billboard,$ as LeafType,xe as Tree,E as TreeOptions,le as TreePreset,z as TreeType,ge as Trellis,ye as whenTreeTexturesLoaded};
