"""Original 18-pixel actors. Edit silhouette rows, palette or poses and rebuild."""
from pathlib import Path
from PIL import Image, ImageDraw

out = Path(__file__).resolve().parents[1] / 'assets/pixel'
palette = ['000000','17182e','443054','805284','ad76a6','493b48','b57965','f4ba86','243e4d','397478','68a591','959683','ebd9aa','fff2ce','a65143','e68859','eabe66','95d8ca']
colors = dict(zip('opPVOhsfgtTqbcraxl',range(18)))
faces = {
'necromancer': ['.....pppppp.....','....ppPPPVPp....','...pPPVVVVPPp...','..pPPVOOOVVPPp..','..pPVpphhhpVPp..','..pPphsffsspPp..','..ppfsfsfffspp..','...pspfffpfs p..','....psfffsfp....','.....pssssp.....'],
'klaus':['.......pppp.....','....pppgTTgp....','...pggTTTTgp....','..ppggggggggpp..','..pqqbbccbqqp...','..pbccbccbcbp...','..pbbppcbppbp...','...pqp pc pqp...','....pbcpcbbp....','.....pbpbpp.....'],
'marta':['.....pppppp.....','...ppraaarapp...','..praaaaaxaarp..','..prarraarraap..','..pqbfshhhsbqp..','..pqsfffffsbqp..','..psppfffspps...','...psfsffffsp...','...pqsffsfsp....','...pqp sssp.....'],
'emil':['.....pppppp.....','...pphhhhhhpp...','...phrrhhhhhp...','..phhhhrrrhhhp..','...phssffsshp...','...psffffffsp...','...pfpfffpfsp...','...psffssffsp...','....psffsfsp....','.....pssssp.....']}
bodies={'necromancer':['....ppOVVPpp....','...pPPOOVVOPp...','..pPPVPPPxxVPp..','..pPVPpPPxPVfp..','..pffpPPPxPVsp..','...ppPPVVxPVp...','...pPVPPPxVPPp..','..pPPVVxVxVPPp..','..ppPPPPPPPPPp..','....phhp.phhp...','...ppppp.ppppp..'],
'klaus':['....pggTTgpp....','...pbgggTTgbp...','..pbpqqbbpTpbp..','..pqpbbbqpTpbp..','..pbpqbqbp.pb p.','...pp.bqb...pp..','....pbbbbp......','.....pqqp.......','....pbp.pbp.....','....pbp.pbp.....','...pbbp.pbbp....'],
'marta':['....pghhhgpp....','...pggxhhxggp...','..pggghxxhgggp..','..pggphhhhpfgp..','..psfphhshpfsp..','...pphhsshppp...','....phhhsshp....','...pghhhhhggp...','...pggggggggp...','....phhp.phhp...','...ppppp.ppppp..']}
bodies['emil']=bodies['marta']
def pixels(d,rows,x,y):
 for j,row in enumerate(rows):
  for i,c in enumerate(row):
   if c in colors:d.point((x+i,y+j),fill=colors[c])
def frame(key,k):
 im=Image.new('P',(24,28)); im.putpalette(bytes.fromhex(''.join(palette)).ljust(768,b'\0')); d=ImageDraw.Draw(im)
 bounce=int(k==2)
 if key in faces:
  pixels(d,bodies[key],4,13);pixels(d,faces[key],4,4+bounce)
  if key=='necromancer':
   d.line((21,23,21,10),fill=5);d.rectangle((20,8,22,10),fill=3);d.point((21,7-k%2),fill=17)
  if key=='marta':
   d.line((21,11,21,23),fill=5);d.rectangle((19,22,23,24),fill=11);d.point((21,25),fill=12)
 else:
  y=13+bounce; shell=14 if key=='assel' else 9
  for x in (4,8,15,19):d.line((x,y+5,x-2+k%2,y+9),fill=1)
  d.ellipse((2,y-4,21,y+7),fill=1); d.ellipse((4,y-3,19,y+4),fill=shell)
  for x in (8,12,16):d.line((x,y-2,x-1,y+3),fill=2)
  d.rectangle((2,y+2,7,y+6),fill=1);d.point((3,y+3),fill=16);d.point((6,y+3),fill=16)
 return im
faces['gunther']=['....pppppppp....','...pqggqgggqp...','..pqTggqqgTggp..','..pggppggppggp..','..pqpxpggpxpqp..','...pgggqqgggp...','...pqggggggqp...','....pqqppqqp....','.....ppqqpp.....']
bodies['gunther']=['..pppggggggppp..','.pqTTggqqggTTqp.','pqqTgggxxgggTTqp','pgggpggxxggpgggp','pgggpqggggqpgggp','.pqqppggggppqqp.','..pppqggggqppp..','....pqgppgqp....','....pggppggp....','...pqqqp pqqp...','...ppppp ppppp..']
faces['veit']=['.....pppppp.....','....pqggggqp....','...pqqggggqqp...','...pqqqqqqqqp...','...pqbbqqbbqp...','...pqsffffsqp...','....pspffpsp....','....phsssshp....','.....phhhhp.....']
bodies['veit']=['...ppqqggqqpp...','..pggqqTTqqggp..','..pqpggTTggpqp..','..pqpggggggpqp..','..pqpggxxggpqp..','...pphhhhhhpp...','....pggggggp....','....pggppggp....','....pggppggp....','...pppppppppp...']
for key in [*faces,'beisser','assel']:
 frames=[frame(key,i) for i in range(4)]
 frames[0].save(out/(key+'.gif'),save_all=True,append_images=frames[1:],duration=[420,160,320,180],loop=0,transparency=0,disposal=2,optimize=False)
