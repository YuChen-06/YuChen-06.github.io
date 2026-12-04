import{A,y as D}from"./hooks.module.D6on2bVO.js";import{T as J,M as j,V as h,c as K,G as Q,P as Z,a as H}from"./createBackgroundRenderer.BI2g85A2.js";/* empty css                       */import{u as tt}from"./jsxRuntime.module.C6ou3Z_F.js";import"./preact.module.DE--1VBR.js";const et=new j,rt=new h,ot=new h;class st extends J{constructor(t,{near:e=.1,far:s=100,fov:o=45,aspect:i=1,left:m,right:a,bottom:M,top:w,zoom:x=1}={}){super(),Object.assign(this,{near:e,far:s,fov:o,aspect:i,left:m,right:a,bottom:M,top:w,zoom:x}),this.projectionMatrix=new j,this.viewMatrix=new j,this.projectionViewMatrix=new j,this.worldPosition=new h,this.type=m||a?"orthographic":"perspective",this.type==="orthographic"?this.orthographic():this.perspective()}perspective({near:t=this.near,far:e=this.far,fov:s=this.fov,aspect:o=this.aspect}={}){return Object.assign(this,{near:t,far:e,fov:s,aspect:o}),this.projectionMatrix.fromPerspective({fov:s*(Math.PI/180),aspect:o,near:t,far:e}),this.type="perspective",this}orthographic({near:t=this.near,far:e=this.far,left:s=this.left||-1,right:o=this.right||1,bottom:i=this.bottom||-1,top:m=this.top||1,zoom:a=this.zoom}={}){return Object.assign(this,{near:t,far:e,left:s,right:o,bottom:i,top:m,zoom:a}),s/=a,o/=a,i/=a,m/=a,this.projectionMatrix.fromOrthogonal({left:s,right:o,bottom:i,top:m,near:t,far:e}),this.type="orthographic",this}updateMatrixWorld(){return super.updateMatrixWorld(),this.viewMatrix.inverse(this.worldMatrix),this.worldMatrix.getTranslation(this.worldPosition),this.projectionViewMatrix.multiply(this.projectionMatrix,this.viewMatrix),this}updateProjectionMatrix(){return this.type==="perspective"?this.perspective():this.orthographic()}lookAt(t){return super.lookAt(t,!0),this}project(t){return t.applyMatrix4(this.viewMatrix),t.applyMatrix4(this.projectionMatrix),this}unproject(t){return t.applyMatrix4(et.inverse(this.projectionMatrix)),t.applyMatrix4(this.worldMatrix),this}updateFrustum(){this.frustum||(this.frustum=[new h,new h,new h,new h,new h,new h]);const t=this.projectionViewMatrix;this.frustum[0].set(t[3]-t[0],t[7]-t[4],t[11]-t[8]).constant=t[15]-t[12],this.frustum[1].set(t[3]+t[0],t[7]+t[4],t[11]+t[8]).constant=t[15]+t[12],this.frustum[2].set(t[3]+t[1],t[7]+t[5],t[11]+t[9]).constant=t[15]+t[13],this.frustum[3].set(t[3]-t[1],t[7]-t[5],t[11]-t[9]).constant=t[15]-t[13],this.frustum[4].set(t[3]-t[2],t[7]-t[6],t[11]-t[10]).constant=t[15]-t[14],this.frustum[5].set(t[3]+t[2],t[7]+t[6],t[11]+t[10]).constant=t[15]+t[14];for(let e=0;e<6;e++){const s=1/this.frustum[e].distance();this.frustum[e].multiply(s),this.frustum[e].constant*=s}}frustumIntersectsMesh(t,e=t.worldMatrix){if(!t.geometry.attributes.position||((!t.geometry.bounds||t.geometry.bounds.radius===1/0)&&t.geometry.computeBoundingSphere(),!t.geometry.bounds))return!0;const s=rt;s.copy(t.geometry.bounds.center),s.applyMatrix4(e);const o=t.geometry.bounds.radius*e.getMaxScaleOnAxis();return this.frustumIntersectsSphere(s,o)}frustumIntersectsSphere(t,e){const s=ot;for(let o=0;o<6;o++){const i=this.frustum[o];if(s.copy(i).dot(t)+i.constant<-e)return!1}return!0}}const G=u=>{u=u.replace(/^#/,""),u.length===3&&(u=u.split("").map(i=>i+i).join(""));const t=parseInt(u,16),e=(t>>16&255)/255,s=(t>>8&255)/255,o=(t&255)/255;return[e,s,o]},nt=`
  attribute vec3 position;
  attribute vec4 random;
  attribute vec3 color;
  
  uniform mat4 modelMatrix;
  uniform mat4 viewMatrix;
  uniform mat4 projectionMatrix;
  uniform float uTime;
  uniform float uSpread;
  uniform float uBaseSize;
  uniform float uSizeRandomness;
  
  varying vec4 vRandom;
  varying vec3 vColor;
  
  void main() {
    vRandom = random;
    vColor = color;
    
    vec3 pos = position * uSpread;
    pos.z *= 10.0;
    
    vec4 mPos = modelMatrix * vec4(pos, 1.0);
    float t = uTime;
    mPos.x += sin(t * random.z + 6.28 * random.w) * mix(0.1, 1.5, random.x);
    mPos.y += sin(t * random.y + 6.28 * random.x) * mix(0.1, 1.5, random.w);
    mPos.z += sin(t * random.w + 6.28 * random.y) * mix(0.1, 1.5, random.z);
    
    vec4 mvPos = viewMatrix * mPos;
    gl_PointSize = (uBaseSize * (1.0 + uSizeRandomness * (random.x - 0.5))) / length(mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`,it=`
  precision highp float;
  
  uniform float uTime;
  uniform float uAlphaParticles;
  varying vec4 vRandom;
  varying vec3 vColor;
  
  void main() {
    vec2 uv = gl_PointCoord.xy;
    float d = length(uv - vec2(0.5));
    
    if(uAlphaParticles < 0.5) {
      if(d > 0.5) {
        discard;
      }
      gl_FragColor = vec4(vColor + 0.2 * sin(uv.yxx + uTime + vRandom.y * 6.28), 1.0);
    } else {
      float circle = smoothstep(0.5, 0.4, d) * 0.8;
      gl_FragColor = vec4(vColor + 0.2 * sin(uv.yxx + uTime + vRandom.y * 6.28), circle);
    }
  }
`,ht=({particleCount:u=200,particleSpread:t=10,speed:e=.1,particleColors:s,moveParticlesOnHover:o=!1,particleHoverFactor:i=1,alphaParticles:m=!1,particleBaseSize:a=100,sizeRandomness:M=1,cameraDistance:w=20,disableRotation:x=!1,className:U})=>{const R=A(null),T=A({x:0,y:0}),k=A("dark");return D(()=>{const d=R.current;if(!d)return;const y=K({depth:!1,alpha:!0});if(!y){d.dataset.webgl="unavailable";return}delete d.dataset.webgl;const c=y.gl;d.appendChild(c.canvas),c.clearColor(0,0,0,0);const z=new st(c,{fov:15});z.position.set(0,0,w);const C=()=>{const r=d.clientWidth,n=d.clientHeight;y.setSize(r,n),z.perspective({aspect:c.canvas.width/c.canvas.height})};window.addEventListener("resize",C,!1),C();const F=r=>{const n=r.clientX/window.innerWidth*2-1,l=-(r.clientY/window.innerHeight*2-1);T.current={x:n,y:l}};o&&document.addEventListener("mousemove",F);const E=()=>{const r=document.documentElement.classList.contains("dark");return k.current=r?"dark":"light",r?["#ffffff","#f0f0f0","#e0e0e0"]:["#333333","#444444","#555555"]},X=(r,n)=>{const l=r.attributes.color.data,v=l.length/3;for(let f=0;f<v;f++){const g=G(n[Math.floor(Math.random()*n.length)]);l.set(g,f*3)}r.attributes.color.needsUpdate=!0},b=u,I=new Float32Array(b*3),L=new Float32Array(b*4),V=new Float32Array(b*3),_=E();for(let r=0;r<b;r++){let n,l,v,f;do n=Math.random()*2-1,l=Math.random()*2-1,v=Math.random()*2-1,f=n*n+l*l+v*v;while(f>1||f===0);const g=Math.cbrt(Math.random());I.set([n*g,l*g,v*g],r*3),L.set([Math.random(),Math.random(),Math.random(),Math.random()],r*4);const $=G(_[Math.floor(Math.random()*_.length)]);V.set($,r*3)}const B=new Q(c,{position:{size:3,data:I},random:{size:4,data:L},color:{size:3,data:V}}),O=new Z(c,{vertex:nt,fragment:it,uniforms:{uTime:{value:0},uSpread:{value:t},uBaseSize:{value:a},uSizeRandomness:{value:M},uAlphaParticles:{value:m?1:0}},transparent:!0,depthTest:!1}),p=new H(c,{mode:c.POINTS,geometry:B,program:O}),Y=()=>{const r=E();X(B,r)},W=new MutationObserver(r=>{r.forEach(n=>{n.type==="attributes"&&n.attributeName==="class"&&(document.documentElement.classList.contains("dark")?"dark":"light")!==k.current&&Y()})});W.observe(document.documentElement,{attributes:!0,attributeFilter:["class"]});let S,N=performance.now(),P=0;const q=r=>{S=requestAnimationFrame(q);const n=r-N;N=r,P+=n*e,O.uniforms.uTime.value=P*.001,o?(p.position.x=-T.current.x*i,p.position.y=-T.current.y*i):(p.position.x=0,p.position.y=0),x||(p.rotation.x=Math.sin(P*2e-4)*.1,p.rotation.y=Math.cos(P*5e-4)*.15,p.rotation.z+=.01*e),y.render({scene:p,camera:z})};return S=requestAnimationFrame(q),()=>{window.removeEventListener("resize",C),o&&document.removeEventListener("mousemove",F),W.disconnect(),cancelAnimationFrame(S),d.contains(c.canvas)&&d.removeChild(c.canvas)}},[u,t,e,o,i,m,a,M,w,x]),tt("div",{ref:R,className:`particles-container ${U??""}`,"aria-hidden":"true"})};export{ht as default};
