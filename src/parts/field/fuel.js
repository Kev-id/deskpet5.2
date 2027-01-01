// Read a physical fuel map once per search. Every failed ignition leaves the
// map intact, so trying the other positions needs no more Canvas readbacks.
const Fuel = (() => {
  const canvas = document.createElement('canvas');

  function inside(bales, x, y, height) {
    for (const b of bales) {
      const X = x - b.x;
      if (Math.abs(X) > 90) continue;
      const Y = height - y / (b.vm || 1) - b.y;
      const c = Math.cos(b.th), s = Math.sin(b.th);
      if (b.kind === 'round' ? X*X + Y*Y < (b.R+2)**2 :
          Math.abs(X*c + Y*s) < b.w/2+2 && Math.abs(-X*s + Y*c) < b.h/2+2) return true;
    }
    return false;
  }

  function read(height, grass) {
    const {D, nx, ny} = Burn;
    if (!nx) return;
    function alpha(draw) {
      const g = Raster.begin(canvas, nx, ny, true);
      g.setTransform(1/D,0,0,1/D,0,ny-height/D);
      draw(g);
      return g.getImageData(0,0,nx,ny).data;
    }
    const ready = Hay.L.filter(b => !b.out && b.rd);
    const solid = ready.filter(b => b.kind && b.body);
    const a = grass && alpha(g => { Turf.draw(g,0); Turf.draw(g,1); });
    const b = ready.length && alpha(g => { for (const bale of ready) Hay.draw(g,bale); });
    Burn.fuel((x,y) => {
      const i = ((ny-1-y)*nx+x)*4+3;
      if (b && b[i] > 14) return inside(solid,(x+.5)*D,(y+.5)*D,height) ? 3 : 2;
      return a && (a[i] > 16 || y === 0 && a[i] > 4) ? 1 : 0;
    });
  }

  function nearby(x,height) {
    for (const dx of [0,20,-20,45,-45,90,-90]) {
      if (Burn.ignite(x+dx,4,10) || Burn.ignite(x+dx,14,14)) return true;
    }
    for (const b of Hay.L) {
      if (!b.out && b.rd && Burn.ignite(b.x,Math.max(3,height-b.y),14)) return true;
    }
    return false;
  }

  function search(x,height,width,top) {
    if (nearby(x,height)) return true;
    if (top) {
      for (let i=30;i<width;i+=14) {
        if ((top(i)>2 || Hay.topAt(i)>2) && nearby(i,height)) return true;
      }
    }
    return false;
  }
  return {read,search,release:()=>Raster.size(canvas,1,1)};
})();
