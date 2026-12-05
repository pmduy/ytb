# Sinh storyboard.json cho Short "Pheasant Island" (phong cách Short Bản Đồ). Chạy: python3 videos/short-pheasant/make_storyboard.py
import json, os
FRC="#1f5fbf"; ESC="#d32f2f"; GOLD="#ffc400"
FR_FLAG=dict(flag=["#0055a4","#ffffff","#ef4135"],vertical=True); ES_FLAG=dict(flag=["#c60b1e","#ffc400","#ffc400","#c60b1e"])
ISL=[-1.766,43.343]; IRUN=[-1.789,43.339]; HEND=[-1.774,43.359]; SJL=[-1.663,43.388]; MAD=[-3.70,40.42]; PAR=[2.35,48.86]; PAV=[9.16,45.18]; BAY=[-1.475,43.493]; SS=[-1.981,43.318]
BASQ=[[-2.35,42.95],[-1.2,43.75]]; WEU=[[-10,35],[9,52]]; ITA=[[-6,38],[14,50]]
def M(b,view,**k): d={"basemap":b,"view":view}; d.update(k); return d
FRm=lambda b="modern",**k: dict(names=["France"],color=FRC,**k); ESm=lambda **k: dict(names=["Spain"],color=ESC,**k)
pin=lambda l,p,**k: dict(label=l,lon=p[0],lat=p[1],**k)
lab=lambda t,lon,lat,**k: dict(text=t,lon=lon,lat=lat,**k)
def C(b,x,**k): d=dict(b); d["x"]=x; d.setdefault("y",60); d.setdefault("scale",.7); d.setdefault("glow",True); d.update(k); return d
def ov(kind,text,pos="top",**k): d={"kind":kind,"text":text,"pos":pos}; d.update(k); return d
def P(kind,x,y,**k): d={"kind":kind,"x":x,"y":y}; d.update(k); return d
FK=dict(preset="king",color=FRC); SON=dict(preset="civilian",color="#5f8fd8",hat="none"); ESS=dict(preset="soldier",color=ESC,hat="helmet",hatColor="#555")
ANNE=dict(preset="civilian",color=ESC,hat="crown"); ELIS=dict(preset="civilian",color=FRC,hat="crown")
MAZ=dict(preset="civilian",color="#b3261e",hat="beret",hatColor="#b3261e"); HARO=dict(preset="civilian",color="#2a2a2a",sash=GOLD)
LOU=dict(preset="king",color=FRC); MT=dict(preset="civilian",color="#e88aa6",hat="crown"); VEL=dict(preset="civilian",color="#3a3a3a",prop="paper")
NFR=dict(preset="sailor",color="#1f3f7a"); NES=dict(preset="sailor",color="#7a1f1f"); PIP=dict(preset="pip")
CARDMAP=lambda b="modern": M(b,BASQ,highlights=[FRm(),ESm()])
BASEISL=lambda b="modern",**k: M(b,BASQ,highlights=[FRm(),ESm()],pins=[pin("Pheasant Island",ISL)],**k)
S=[]
def sc(cue,type,**k): d={"id":f"s{len(S)+1:02d}","cue":cue,"type":type}; d.update(k); S.append(d)

# Hook + vấn đề
sc("This island changes country","map",map=M("modern",WEU,viewTo=BASQ,highlights=[FRm(),ESm()],pins=[pin("This island",ISL,at=1.6)]),props=[P("ring",50,50,scale=.7,at=2.0)],
   overlays=[ov("headline","Changes country\nevery 6 MONTHS",highlight="6 MONTHS",size=120)])
sc("From February to July","map",map=BASEISL(flags=[dict(lon=-1.766,lat=43.343,**ES_FLAG,size=2.2,at=0.2)]),overlays=[ov("caption","FEB – JUL: SPAIN",pos="top-left")])
sc("From August to January","map",map=BASEISL(flags=[dict(lon=-1.766,lat=43.343,**FR_FLAG,size=2.2,at=0.2)]),overlays=[ov("caption","AUG – JAN: FRANCE",pos="top-left")])
sc("It is only about two hundred","stat",map=BASEISL(),value=200,suffix=" m",label="long · nobody lives there")
sc("So why do two countries","card",map=CARDMAP("modern"),text="Why take\n*turns?*",noCaptions=True)
sc("The answer starts","card",map=M("1530",WEU,highlights=[dict(names=["France"],color=FRC),dict(names=["Spain"],color=ESC)]),text="500 years\n*ago…*",noCaptions=True)
# 1525–1526
sc("February 1525","map",map=M("1530",ITA,highlights=[dict(names=["France"],color=FRC),dict(names=["Spain"],color=ESC),dict(names=["Milan"],color=GOLD,at=0.5)],pins=[pin("Pavia",PAV,at=0.6)]),overlays=[ov("caption","Feb 1525",pos="top-left")])
sc("the King of France","toon",map=M("1530",ITA,highlights=[dict(names=["Milan"],color=GOLD)]),cast=[C(FK,32,label="Francis I",mood="shock"),C(ESS,72,mood="smug",prop="rifle",flip=True,cue="captured")],overlays=[ov("headline","CAPTURED",highlight="CAPTURED",cue="captured",size=130)])
sc("To get out","toon",map=M("1530",WEU,highlights=[dict(names=["Spain"],color=ESC)]),props=[P("document",64,40,text="TREATY",scale=1.2)],cast=[C(FK,26,mood="sad",prop="paper",label="Francis I")])
sc("and hands over his two eldest sons","toon",map=M("1530",WEU,highlights=[dict(names=["Spain"],color=ESC)]),cast=[C(FK,22,mood="sad",scale=.65),C(SON,50,scale=.45,mood="shock"),C(SON,64,scale=.42,mood="sad")],overlays=[ov("headline","2 sons\nas HOSTAGES",highlight="HOSTAGES",size=110)])
sc("In March 1526","map",map=BASEISL("1530",viewTo=[[-1.95,43.2],[-1.55,43.5]]),overlays=[ov("caption","Mar 1526",pos="top-left")])
sc("The king crosses north","toon",map=BASEISL("1530"),cast=[C(FK,50,y=50,scale=.55,mood="happy",exit="right",outCue="His two young"),C(SON,40,y=66,scale=.4,mood="sad",enter="right",cue="His two young"),C(SON,56,y=66,scale=.38,mood="sad",enter="right",cue="His two young")],overlays=[ov("yellow","↑ FRANCE",pos="top-left",cue="north"),ov("yellow","↓ SPAIN",pos="top-right",cue="south")])
sc("They are not freed until 1530","card",map=CARDMAP("1530"),text="Freed in\n*1530*",noCaptions=True)
# 1615
sc("In 1615, the same spot","map",map=BASEISL("1600"),overlays=[ov("caption","1615",pos="top-left")])
sc("Anne of Austria goes north","toon",map=BASEISL("1600"),cast=[C(ANNE,30,label="Anne",mood="neutral",y=54,scale=.6),C(ELIS,70,label="Elisabeth",mood="neutral",flip=True,y=66,scale=.6,cue="Elisabeth")],overlays=[ov("yellow","↑ to marry the French king",cue="north")])
sc("Elisabeth of France goes south","toon",map=BASEISL("1600"),cast=[C(ANNE,30,label="Anne",mood="happy",y=50,scale=.55),C(ELIS,70,label="Elisabeth",mood="happy",flip=True,y=68,scale=.55)],overlays=[ov("yellow","↓ to marry Spain's future king",pos="top-right")])
# 1659
sc("France and Spain have been at war","map",map=M("1650",WEU,highlights=[dict(names=["France"],color=FRC),dict(names=["Spain"],color=ESC)],arrows=[dict(**{"from":[2,46],"to":[-3,41]},color="#f5f5f5",at=0.5,dur=0.8),dict(**{"from":[-3,41],"to":[2,46]},color="#f5f5f5",at=1.0,dur=0.8,bend=0.3)]),overlays=[ov("caption","at war since 1635",pos="top-left")])
sc("In 1659, they need a place","card",map=CARDMAP("1650"),text="Where can\n*enemies* talk?",noCaptions=True)
sc("They choose this island","map",map=BASEISL("1650",viewTo=[[-1.95,43.2],[-1.55,43.5]]),overlays=[ov("headline","This island.",highlight="island.",size=120)])
sc("Cardinal Mazarin for France","toon",map=BASEISL("1650"),cast=[C(MAZ,28,label="Mazarin",mood="smug"),C(HARO,72,label="Luis de Haro",mood="smug",flip=True,cue="Luis de Haro")],overlays=[ov("headline","20+ meetings",highlight="20+",cue="more than twenty")])
sc("A Spanish letter explains","toon",map=BASEISL("1650"),props=[P("document",50,40,text="31 JULY 1659",scale=1.2)],cast=[C(PIP,24,mood="smug",scale=.6)])
sc("The cardinal will negotiate","toon",map=BASEISL("1650"),cast=[C(MAZ,30,mood="happy",prop="flag",flagVertical=True,flag=["#0055a4","#ffffff","#ef4135"]),C(HARO,70,mood="happy",prop="flag",flag=["#c60b1e","#ffc400","#ffc400","#c60b1e"],flip=True)],overlays=[ov("yellow","French soil",pos="top-left",cue="French soil"),ov("yellow","Spanish soil",pos="top-right",cue="Spanish soil")])
sc("On November 7th, 1659","card",map=CARDMAP("1650"),text="Treaty of\nthe *Pyrenees*",noCaptions=True,props=[P("calendar",50,72,text="NOV",text2="7")])
sc("The young Louis the Fourteenth","toon",map=M("1650",WEU,highlights=[dict(names=["France"],color=FRC),dict(names=["Spain"],color=ESC)]),cast=[C(LOU,30,label="Louis XIV",mood="happy"),C(MT,70,label="Maria Theresa",mood="happy",flip=True,cue="Maria Theresa")],props=[P("crown",50,30,scale=.8,cue="marry")])
# 1660
sc("In June 1660, the two kings","toon",map=BASEISL("1650"),cast=[C(LOU,30,label="Louis XIV",mood="neutral"),C(dict(preset="king",color=ESC),70,label="Philip IV",mood="neutral",flip=True)],overlays=[ov("caption","June 1660",pos="top-left")])
sc("Three days later","map",map=M("1650",BASQ,highlights=[dict(names=["France"],color=FRC),dict(names=["Spain"],color=ESC)],pins=[pin("Saint-Jean-de-Luz",SJL,at=0.4)]),cast=[C(LOU,30,scale=.55,mood="happy"),C(MT,46,scale=.55,mood="happy")],overlays=[ov("headline","WEDDING",highlight="WEDDING",cue="marries",size=130)])
sc("The pavilion for that meeting","toon",map=BASEISL("1650"),cast=[C(VEL,50,label="Velázquez",mood="happy",scale=.75)],overlays=[ov("yellow","court painter",cue="court painter")])
sc("He fell ill","map",map=M("1650",WEU,highlights=[dict(names=["Spain"],color=ESC)],pins=[pin("Madrid",MAD,at=0.3)]),cast=[C(VEL,70,mood="sad",scale=.6,exit="vanish",outCue="died")],overlays=[ov("caption","Aug 1660",pos="top-left")])
# 1856 → hôm nay
sc("Two centuries later","map",map=M("modern",BASQ,highlights=[FRm(),ESm()],pins=[pin("Bayonne",BAY,at=0.4),pin("Pheasant Island",ISL)]),overlays=[ov("caption","Treaty of Bayonne 1856",pos="top-left",cue="Treaty")])
sc("says the island belongs, undivided","card",map=CARDMAP("modern"),text="It belongs to\n*BOTH*",noCaptions=True)
sc("Not half each","card",map=CARDMAP("modern"),text="Not half each.\n*All of it, to both.*",noCaptions=True)
sc("And in 1901","map",map=BASEISL(flags=[dict(lon=-1.80,lat=43.25,**ES_FLAG,size=1.8,at=0.4),dict(lon=-1.70,lat=43.45,**FR_FLAG,size=1.8,at=0.8)]),overlays=[ov("headline","1901:\n6 months each",highlight="6 months each",cue="six months")])
sc("Today, a naval commander","toon",map=BASEISL(),cast=[C(NES,28,mood="smug",label="San Sebastián"),C(NFR,72,mood="smug",flip=True,label="French Navy")],overlays=[ov("headline","\"VICEROYS\"",highlight="VICEROYS",cue="viceroys")])
sc("At each switch","toon",map=BASEISL(),cast=[C(NES,24,mood="sad",prop="flag",flag=["#c60b1e","#ffc400","#ffc400","#c60b1e"],outCue="comes down",exit="left"),C(NFR,72,mood="happy",prop="flag",flagVertical=True,flag=["#0055a4","#ffffff","#ef4135"],flip=True,cue="The other goes up",enter="up")])
sc("The island is closed","map",map=BASEISL(viewTo=[[-1.95,43.2],[-1.55,43.5]]),props=[P("x",50,48,cue="closed",scale=.9)],overlays=[ov("yellow","closed to the public",cue="closed")])
# Kết luận + CTA
sc("A king was swapped","toon",map=BASEISL("1530"),cast=[C(FK,30,scale=.6,mood="sad"),C(SON,56,scale=.42,mood="sad"),C(SON,68,scale=.4,mood="sad")])
sc("Two empires made peace","toon",map=BASEISL("1650"),cast=[C(MAZ,28,mood="happy",scale=.6),C(HARO,72,mood="happy",flip=True,scale=.6)],props=[P("document",50,40,text="PEACE",scale=1.1)])
sc("And two countries still share it","map",map=BASEISL(flags=[dict(lon=-1.80,lat=43.25,**ES_FLAG,size=1.8),dict(lon=-1.70,lat=43.45,**FR_FLAG,size=1.8)]),overlays=[ov("headline","6 months\nEACH.",highlight="EACH.",cue="Six months",size=140)])
sc("Subscribe for more","toon",map=M("modern",WEU,highlights=[FRm(),ESm()]),cast=[C(PIP,50,pose="wave",mood="happy",say="Subscribe!",scale=.8)],overlays=[ov("headline","Weird borders:\nwhat's next?",highlight="next?",cue="Should we",size=105)])

sb={"title":"This Island Changes Country Every 6 Months","style":"short","width":1080,"height":1920,
 "thumbnail":{"style":"short","map":M("modern",[[-3.2,42.4],[-0.4,44.4]],highlights=[FRm(),ESm()],flags=[dict(lon=-1.25,lat=43.75,**FR_FLAG,size=3),dict(lon=-2.75,lat=42.75,**ES_FLAG,size=3)]),
   "text":"6 MONTHS SPAIN\n6 MONTHS FRANCE","highlight":"6 MONTHS FRANCE","size":125,"textTop":230,
   "cast":[C(ESS,26,y=97,scale=.85,mood="shock",pose="up"),C(dict(preset="soldier",color=FRC,hat="cap",hatColor=FRC),76,y=97,scale=.85,mood="angry",flip=True)],
   "props":[P("ring",51,52,scale=.9),P("arrow",73,62,size=205),P("text",50,70,text="THIS ISLAND",size=90,color="#ffd23a")]},
 "music":[{"cue":"This island","mood":"intrigue","track":"Hidden Agenda"},{"cue":"February 1525","mood":"period","track":"Virtutes Instrumenti"},{"cue":"France and Spain have been at war","mood":"tension","track":"Impact Prelude"},{"cue":"Two centuries later","mood":"reflective","track":"Ascending the Vale"}],
 "scenes":S}
json.dump(sb,open(os.path.join(os.path.dirname(__file__),"storyboard.json"),"w"),indent=1,ensure_ascii=False)
print(len(S),"scenes")
