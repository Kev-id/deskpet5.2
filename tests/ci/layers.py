"""Exercise the actual bundled view, including the Canvas fallback on CI."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 960, "height": 720})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.add_init_script("""
        window.handlers={};
        window.deskIO={on:(name,fn)=>handlers[name]=fn,send(){}};
    """)
    page.goto((ROOT / "app/world-view.html").as_uri())
    result = page.evaluate("""() => {
        const check=(valid,msg)=>{if(!valid)throw Error(msg)};
        const el=id=>document.getElementById(id);
        const hidden=id=>el(id).width===1&&el(id).height===1&&getComputedStyle(el(id)).display==='none';
        handlers.origin({x:0,y:0,w:960,h:720,z:1});
        for(const id of ['cf','cg','ra','rb','wa','wu','wc'])check(hidden(id),id+' at boot');
        const state={}, frame=d=>{Object.assign(state,d);WV.apply(d,state);WV.draw()};
        const scene=mkWinter(), {Snow,Win,Man}=scene;
        Snow.init(960,720);
        Snow.lay(1);
        Win.mark(50,'foot');
        const initial={};
        WinterSync.write(scene,initial,{x0:0,y0:0,w:960,h:720},
          'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>',0,null);
        let uploads=0;
        const proto=CanvasRenderingContext2D.prototype,put=proto.putImageData;
        proto.putImageData=function(img,...args){
          if(img.height===20)uploads++;
          return put.call(this,img,...args);
        };
        frame(initial);
        check(hidden('wu')&&hidden('wc'),'empty upper or front canvas');
        const ground=el('wa').getContext('2d');
        check(ground.getImageData(0,310,960,30).data.some(Boolean),'missing slope');
        for(let i=0;i<25;i++)frame({w2:new Int16Array([100+i,6000,560,500,180,20])});
        check(uploads===1,'unchanged slope uploaded '+uploads+' times');
        const ball=Snow.shell(200,150,0,0,0,6000);
        frame({w3:Snow.packB()});
        check(!hidden('wu')&&el('wu').getContext('2d').getImageData(150,100,100,100).data.some(Boolean),'airborne ball');
        Snow.w.balls.remove(ball);
        frame({w3:''});
        check(hidden('wu'),'upper did not shrink');
        Man.now(400,3); Man.step(.012); Man.down(...Man.at().c[2]); Man.move(410,130);
        frame({w4:Man.pack()});
        check(!hidden('wu')&&el('wu').getContext('2d').getImageData(350,70,120,120).data.some(Boolean),'head');
        Win.puff(200,680);
        frame({w6:Win.pack()});
        check(!hidden('wc'),'front mist missing');
        frame({w6:'',w4:''});
        check(hidden('wc')&&hidden('wu'),'front or upper still allocated');
        Snow.f.depth[100]+=8;
        Snow.f.version++;
        frame({w1:Snow.packH()});
        check(uploads===2,'slope did not refresh');
        frame({w0:''});
        check(hidden('wa'),'winter exit');
        const field=window.__fd;
        const enter=(k,sid,w=960)=>{
          const v={gc:{s:[0,720,w],k,sid,ph:'on',pc:1},gb:JSON.stringify({k,deal:[]}),pl:[],sd:[]};
          field.apply(v,v);
          field._.tick(.04);
          field._.show();
        };
        enter('spring',1);
        enter('summer',2);
        field._.EV.grow();
        enter('autumn',3);
        field._.EV.fire({x:310,soon:true});
        field._.tick(.05);
        field._.show();
        check(field._.act&&field._.Burn.any,'no ignition');
        const webgl=field._.Flame.ok;
        if(webgl)check(!hidden('g_fc'),'missing WebGL layer');
        field._.EV.douse();
        field._.Burn.K.keep=0;
        field._.Burn.K.fade=.1;
        field.quiet=true;
        for(let i=0;i<440&&field._.act;i++)field._.tick(.05);
        check(!field._.act&&!field._.Flame.ok&&hidden('g_fc'),'fire did not release');
        field.quiet=false;
        field._.EV.fire({x:310,soon:true});
        check(field._.act&&field._.Flame.ok===webgl,'reignite');
        enter('autumn',3,800);
        check(!field._.act&&!field._.Flame.ok&&hidden('g_fc'),'resize');
        field.apply({gc:null},{});
        check(!field._.Flame.ok,'leaked WebGL state');
        for(const id of ['g_fa','g_fb','g_fc','g_fd'])check(hidden(id),id+' after exit');
        return {uploads,webgl};
    }""")
    assert not errors, errors
    print("Layer checks passed", result)
    browser.close()
