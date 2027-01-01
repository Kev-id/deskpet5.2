// Composition root inside mkWinter. Keep the same paint order in both bands.
const { back: manBack, front: manFront } = Snow.layer;
Snow.layer.backMan = manBack;
Snow.layer.frontMan = manFront;
const ws = { Snow, Man, Ice, Win, Tc, Fr, Hw, crow: null, hit: null };
Snow.layer.back = g => { Fr.back(g); Ice.draw(g); Win.back(g); manBack(g); };
Snow.layer.front = g => { manFront(g); Win.front(g); Hw.front(g); Fr.front(g); };
Snow.layer.land = p => Ice.land(p) || Tc.land(p) || Fr.land(p) || (ws.crow && ws.crow(p));
Snow.layer.pre = Ice.pre;
Snow.layer.post = Ice.post;
Man.env = Ice;
Fr.hooks.hit=(x,y,p)=>{if(ws.hit&&ws.hit(x,y))return'砸到乌鸦，它吓一跳';if(Man.m&&Man.bonk(x,y,p.big?2:1))return'砸到雪人，掉了一小块雪';for(const b of Snow.w.balls.list)if(Math.hypot(x-b.x,y-b.y)<b.radius)return b.core?'砸在壳上，壳没事':'砸在雪球上';return 0};

return ws;
