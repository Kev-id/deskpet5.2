// All field content uses the same logical ground line, including smaller
// bottom-aligned buffers. Never change world coordinates to fit a crop.
function createFieldLayers(height, turf) {
  const el={}, ctx={};
  for (const id of ['fa','fb','fc','fd']) {
    el[id]=document.getElementById('g_'+id);
    if (id!=='fc') ctx[id]=el[id].getContext('2d');
  }
  const sc=document.createElement('canvas'), sg=sc.getContext('2d');
  let left,bottom,width,zoom,dpr,ratio;

  function place(canvas,h) {
    if (h) RenderBudget.place(canvas,left,bottom-h*zoom,width,h*zoom,dpr);
    else RenderBudget.hide(canvas);
  }

  function fit(screen,origin,z,active,webgl) {
    turf.release();
    zoom=z;
    dpr=RenderBudget.dpr();
    ratio=dpr*z;
    width=screen.w*z;
    left=(screen.x0-origin.x)*z;
    bottom=(screen.gy-origin.y)*z;
    place(el.fc,active&&webgl?height:0);
    RenderBudget.syncCanvasBuffer(sc,active,width*dpr,height*ratio);
    return ratio;
  }

  function clear(g,h) {
    g.setTransform(1,0,0,1,0,0);
    g.clearRect(0,0,g.canvas.width,g.canvas.height);
    g.setTransform(ratio,0,0,ratio,0,(h-height)*ratio);
  }

  // Only a grass-only surface may keep its last pixels. A mixed layer
  // invalidates that state even if it has the same dimensions.
  function begin(grass,back,herbs,front,fire) {
    function ground(id,ly,extent) {
      const h=Math.max(grass,extent);
      place(el[id],h);
      const paint=turf.needsPaint(ly,ratio,grass>0&&!extent);
      if (h&&paint) clear(ctx[id],h);
      return paint;
    }
    const rear=ground('fa',0,back);
    place(el.fb,herbs?130:0);
    if (herbs) clear(ctx.fb,130);
    const repaint=ground('fd',1,front);
    if (fire) clear(sg,height);
    return {rear,front:repaint};
  }

  return {el,ctx,sc,sg,fit,begin,
    hideFire:()=>RenderBudget.hide(el.fc,sc),
    hideGround:()=>RenderBudget.hide(el.fa,el.fb,el.fd)};
}
