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
        window.pending=[];
        window.requestAnimationFrame=fn=>pending.push(fn);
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
        // Same DOM node must survive bee motion and changing wing phase.
        let time=1000;
        const send=data=>{
          handlers.frame(data);
          time+=50;
          for(const f of pending.splice(0))f(time);
        };
        const bee=i=>'<use href="#bee_f'+i+'" transform="translate('+i+' 10)"/>';
        send({be:bee(0)});
        const node=el('be').firstChild;
        send({be:bee(1)});
        check(el('be').firstChild===node&&node.getAttribute('href')==='#bee_f1','bee diff');
        const plant={id:5,sn:1,x:450,y:720,gy:720,rt:0,sx:1,sy:1,ox:0,oy:0,al:1,
          o:{kind:'cabbage',px:100,t:1,b:1,boltH:2.2,w:.18,seed:7}};
        const pixels=id=>{
          const e=el(id);
          return e.getContext('2d').getImageData(0,0,e.width,e.height).data.some(Boolean);
        };
        send({pl:[plant]});
        check(el('cv').height===320&&pixels('cv'),'tall plant band');
        plant.o.wall=-1;plant.y=300;
        send({pl:[plant]});
        check(el('cv').height===720&&pixels('cv'),'wall crop');
        plant.o.wall=0;plant.y=720;plant.o.b=0;plant.o.w=0;
        plant.o.bites={1:[[.5,.2,.05]],2:[[.6,.2,.04]]};
        send({pl:[plant]});
        check(el('cv').height===192&&pixels('cv'),'bite scratch or stale clip');
        plant.fr=1;plant.y=220;plant.o.kind='lettuce';
        send({pl:[plant]});
        check(el('cv').height===720&&pixels('cv'),'airborne lettuce');
        send({pl:[]});
        check(hidden('cv'),'plant release');
        for(let n=0;n<2;n++){
          const stage=el('rst');
          Object.assign(stage.style,{display:'',width:'640px',height:'520px'});
          Rite.begin(640,'芽'); Rite.render(1); Rite.render(1);
          check(el('rcw').querySelector('.head'),'ceremony crow');
          Rite.end();
          check(el('rpl').width===1&&el('rtw').width===1&&!el('rcw').firstChild,'ceremony release');
        }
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
        field._.Turf.full();field._.show();
        for(const id of ['g_fa','g_fd'])check(el(id).height===64&&pixels(id),id+' grass strip');
        check(hidden('g_fb'),'wildflowers absent');
        field._.Fall.add(530,110,{ly:0});
        field._.Fall.add(315,150,{ly:1});
        field._.show();
        check(el('g_fd').height===560&&el('g_fa').height===560,'airborne leaves');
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
        const {Butt,Hay,Fall}=field._;
        const bale=Hay.mk(350,520);
        bale.sl=1;
        const leaf=Fall.add(500,554,{st:'lie',ly:1});
        Butt.toss(250,1);
        Butt.step(.05,.05);
        field._.show();
        check(Butt.active&&pixels('g_fd')&&bale.cv,'autumn overlay');
        Butt.wipe();
        const stable=bale.cv;
        field._.show();
        check(stable===bale.cv,'idle sheaf was rebaked');
        check(el('g_fd').height<560,'settled hay and leaf band');
        leaf.st='fly';leaf.y=260;
        field._.show();
        check(el('g_fd').height===560,'leaf launch crop');
        field.apply({gc:null},{});
        check(!Butt.active&&!Hay.L.length&&!Fall.L.length,'autumn objects retained');
        check(!field._.Flame.ok,'leaked WebGL state');
        for(const id of ['g_fa','g_fb','g_fc','g_fd'])check(hidden(id),id+' after exit');
        return {uploads,webgl};
    }""")
    assert not errors, errors
    print("Layer checks passed", result)
    browser.close()
