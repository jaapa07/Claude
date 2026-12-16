let st=$('stick')
function steer(e){let b=st.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,d=max(35,hypot(x,y));sx=x/d;sy=y/d;$('nub').style.transform='translate('+sx*35+'px,'+sy*35+'px)'}
st.onpointerdown=e=>{st.setPointerCapture(e.pointerId);steer(e)};st.onpointermove=e=>{if(st.hasPointerCapture(e.pointerId))steer(e)};st.onlostpointercapture=()=>clearInput();$('pulse').onpointerdown=attack
function resize(){w=cv.clientWidth;h=cv.clientHeight;let d=min(2,devicePixelRatio);cv.width=w*d;cv.height=h*d;z=max(.6,min(1.35,w/690,h/625))}
window.onresize=resize;resize()
