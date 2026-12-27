// Lebensmittel: id|Name|Gruppe|kcal,KH,Eiweiss,Fett,Zucker,Ballaststoffe,ges.Fett,Salz (je 100 g/ml, gerundete Richtwerte)|Portion:g;...
const RAW = `
apfel|Apfel|obst|52,12,0.3,0.2,10,2.4,0,0|Stück:150
banane|Banane|obst|89,20,1.1,0.3,12,2.6,0.1,0|Stück:120
birne|Birne|obst|57,12,0.4,0.1,10,3.1,0,0|Stück:170
orange|Orange|obst|47,9,0.9,0.1,9,2.4,0,0|Stück:150
mandarine|Mandarine|obst|50,10,0.8,0.3,10,1.8,0,0|Stück:70
beeren|Beerenmischung (TK)|obst|45,7,1,0.4,6,5,0,0|Handvoll:80
erdbeere|Erdbeeren|obst|32,5.5,0.7,0.3,5,2,0,0|Schale:200
heidelbeere|Heidelbeeren|obst|57,12,0.7,0.3,10,2.4,0,0|Handvoll:60
traube|Weintrauben|obst|69,16,0.7,0.2,15,0.9,0,0|Handvoll:100
kiwi|Kiwi|obst|61,11,1.1,0.5,9,3,0,0|Stück:75
mango|Mango|obst|60,14,0.8,0.4,13,1.6,0.1,0|halbe Frucht:150
ananas|Ananas|obst|50,12,0.5,0.1,10,1.4,0,0|Scheibe:80
melone|Wassermelone|obst|30,7,0.6,0.2,6,0.4,0,0|Stück:250
avocado|Avocado|obst|160,2,2,15,0.7,6.7,2.1,0|halbe Frucht:80
zitrone|Zitronensaft|obst|22,6.5,0.4,0.2,2.5,0.3,0,0|EL:15
datteln|Datteln, getrocknet|obst|282,68,2.5,0.4,63,8,0,0|Stück:8
tomate|Tomate|gemuese|18,2.7,0.9,0.2,2.6,1.2,0,0.01|Stück:100
passata|Passierte Tomaten|gemuese|32,5,1.4,0.2,4.5,1.5,0,0.3|Glas:200
gurke|Gurke|gemuese|14,2,0.7,0.1,1.7,0.7,0,0|Stück:100
paprika|Paprika, rot|gemuese|31,4.5,1,0.3,4.2,2.1,0,0|Stück:160
karotte|Karotte|gemuese|41,7,0.9,0.2,4.7,2.8,0,0.17|Stück:80
brokkoli|Brokkoli|gemuese|34,4,2.8,0.4,1.7,2.6,0,0.08|Portion:200
blumenkohl|Blumenkohl|gemuese|25,3,1.9,0.3,1.9,2,0.1,0.07|Portion:200
spinat|Spinat|gemuese|23,1.4,2.9,0.4,0.4,2.2,0.1,0.2|Handvoll:40
zucchini|Zucchini|gemuese|17,2.1,1.2,0.3,2,1,0.1,0.02|Stück:200
aubergine|Aubergine|gemuese|25,3,1,0.2,3,3,0,0|Stück:250
zwiebel|Zwiebel|gemuese|40,7.5,1.1,0.1,4.2,1.7,0,0.01|Stück:80
knoblauch|Knoblauch|gemuese|149,31,6.4,0.5,1,2.1,0.1,0.04|Zehe:3
salat|Blattsalat|gemuese|15,1.5,1.4,0.2,0.8,1.3,0,0.07|Portion:60
champignon|Champignons|gemuese|22,2.3,3.1,0.3,2,1,0,0.01|Portion:100
kuerbis|Hokkaido-Kürbis|gemuese|40,7,1.3,0.3,4,2,0.1,0|Portion:200
kohl|Weißkohl|gemuese|25,3.5,1.3,0.1,3.2,2.5,0,0.05|Portion:150
mais|Mais (Dose)|gemuese|86,15,3,1.3,5,2.5,0.2,0.5|kleine Dose:140
erbsen|Erbsen (TK)|gemuese|81,9,5.4,0.4,5,5.5,0.1,0.01|Portion:100
kartoffel|Kartoffeln, gekocht|beilage|77,16,2,0.1,0.8,2,0,0.01|Stück:90
suesskartoffel|Süßkartoffel|beilage|86,17,1.6,0.1,4.2,3,0,0.14|Stück:200
reis|Reis, gekocht|beilage|130,28,2.7,0.3,0.1,0.4,0.1,0|Portion:180
vollkornreis|Vollkornreis, gekocht|beilage|123,24,2.7,1,0.2,1.6,0.3,0|Portion:180
nudeln|Nudeln, gekocht|beilage|158,30,5.8,0.9,0.6,1.8,0.2,0|Portion:220
vollkornnudeln|Vollkornnudeln, gekocht|beilage|149,26,6,1.7,0.8,4,0.3,0|Portion:220
quinoa|Quinoa, gekocht|beilage|120,18.5,4.4,1.9,0.9,2.8,0.2,0.02|Portion:180
couscous|Couscous, gekocht|beilage|112,22,3.8,0.2,0.1,1.4,0,0.01|Portion:180
gnocchi|Gnocchi|beilage|160,33,4,0.8,1,2,0.2,1.1|Portion:200
pommes|Pommes, gebacken|beilage|165,25,2.6,5.5,0.5,3,0.6,0.6|Portion:150
hafer|Haferflocken|brot|370,59,13.5,7,0.7,10,1.3,0.01|Portion:50;EL:10
muesli|Müsli, ungesüßt|brot|360,59,11,7,12,9,1.2,0.05|Portion:60
vollkornbrot|Vollkornbrot|brot|215,38,7,1.5,2,8,0.3,1.1|Scheibe:50
mischbrot|Mischbrot|brot|230,45,7,1.2,2,5,0.2,1.2|Scheibe:45
toast|Toastbrot|brot|260,48,8,3.5,4,3,0.5,1.1|Scheibe:25
broetchen|Brötchen|brot|275,55,9,1.5,2.5,3,0.3,1.3|Stück:55
brezel|Laugenbrezel|brot|290,55,8.5,3.5,2,3,1,2.2|Stück:85
croissant|Croissant|brot|406,43,8,21,9,2.5,12,1|Stück:60
wrap|Weizentortilla|brot|310,52,8,7,2.5,3,1.5,1.2|Stück:62
knaecke|Knäckebrot|brot|335,63,10,1.7,1.5,15,0.3,1.1|Scheibe:12
mehl|Weizenmehl|brot|345,72,10,1,0.7,4,0.2,0|EL:10
milch|Milch 1,5 %|milch|47,4.9,3.4,1.5,4.9,0,1,0.12|Glas:200
vollmilch|Milch 3,5 %|milch|65,4.8,3.4,3.6,4.8,0,2.4,0.12|Glas:200
hafermilch|Haferdrink|milch|45,7,1,1.4,4,0.8,0.2,0.1|Glas:200
sojamilch|Sojadrink, ungesüßt|milch|33,0.5,3.3,1.8,0.3,0.6,0.3,0.08|Glas:200
joghurt|Naturjoghurt 1,5 %|milch|47,4.5,3.8,1.5,4.5,0,1,0.13|Becher:150
griechisch|Joghurt griechischer Art|milch|120,4,5,9.5,4,0,6.5,0.12|Portion:150
skyr|Skyr natur|milch|63,4,11,0.2,4,0,0.1,0.12|Becher:150
sojajoghurt|Sojajoghurt natur|milch|50,2,4,2.3,1.9,1,0.4,0.15|Portion:150
quark|Magerquark|milch|67,4,12,0.2,4,0,0.1,0.1|Portion:250
huettenkaese|Körniger Frischkäse|milch|98,3,12,4,3,0,2.6,0.8|Becher:200
frischkaese|Frischkäse|milch|250,3.5,5.5,24,3.5,0,16,0.7|EL:25
gouda|Gouda|milch|356,0,25,28,0,0,18,1.8|Scheibe:30
mozzarella|Mozzarella|milch|245,1,18,19,1,0,13,0.5|Kugel:125
feta|Feta|milch|265,1,17,21,1,0,15,2.8|Portion:50
parmesan|Parmesan|milch|400,0,33,29,0,0,19,1.6|EL:10
butter|Butter|fett|740,0.7,0.7,82,0.7,0,54,0.02|TL:5;EL:12
sahne|Schlagsahne|milch|300,3.2,2.3,31,3.2,0,20,0.08|EL:15
ei|Ei|eiweiss|143,0.7,12.6,9.5,0.4,0,3.1,0.36|Stück (M):55
haehnchen|Hähnchenbrust|eiweiss|110,0,23,1.5,0,0,0.4,0.15|Portion:150
pute|Putenbrust|eiweiss|107,0,24,1,0,0,0.3,0.15|Portion:150
rind|Rindersteak|eiweiss|150,0,22,6.5,0,0,2.7,0.15|Portion:180
hack|Rinderhack|eiweiss|215,0,19,15,0,0,6.5,0.18|Portion:125
schwein|Schweineschnitzel, natur|eiweiss|115,0,22,2.5,0,0,0.9,0.15|Portion:150
lachs|Lachsfilet|eiweiss|206,0,20,14,0,0,3,0.12|Filet:125
seelachs|Seelachsfilet|eiweiss|75,0,17,0.8,0,0,0.1,0.25|Filet:150
thunfisch|Thunfisch im eigenen Saft|eiweiss|110,0,25,1,0,0,0.3,0.9|Dose:140
garnelen|Garnelen|eiweiss|85,0.5,19,0.8,0,0,0.2,0.8|Portion:120
schinken|Kochschinken|eiweiss|110,1,20,3,1,0,1.1,2.2|Scheibe:20
salami|Salami|eiweiss|375,1,21,32,0.7,0,12,3.9|Scheibe:8
wiener|Wiener Würstchen|eiweiss|280,1,13,25,0.7,0,10,2|Stück:70
tofu|Tofu natur|eiweiss|125,1.5,14,7,0.5,1.5,1.1,0.02|Portion:125
linsen|Linsen, gekocht|eiweiss|116,16,9,0.4,1.8,7.9,0.1,0.01|Portion:180
rotelinsen|Rote Linsen, trocken|eiweiss|340,50,25,1.8,2,11,0.3,0.01|Portion:70
kichererbsen|Kichererbsen (Dose)|eiweiss|125,16,7,2.5,0.5,6,0.3,0.5|Dose:240
kidney|Kidneybohnen (Dose)|eiweiss|105,14,7.5,0.6,1.5,7,0.1,0.5|Dose:250
proteinpulver|Proteinpulver Vanille|eiweiss|380,7,76,5,5,1,2,0.8|Messlöffel:30
hummus|Hummus|fett|270,11,7,21,1,5,2.5,1.1|EL:25
olivenoel|Olivenöl|fett|884,0,0,100,0,0,14,0|TL:4;EL:10
rapsoel|Rapsöl|fett|884,0,0,100,0,0,7,0|TL:4;EL:10
pesto|Basilikumpesto|fett|450,6,5,45,3,2,7,2.5|EL:20
mandeln|Mandeln|fett|600,5,21,52,4.5,12,4,0|Handvoll:25
walnuss|Walnüsse|fett|690,6,15,65,2.6,6.7,6,0|Handvoll:25
cashew|Cashewkerne|fett|570,27,18,44,6,3.3,8,0.03|Handvoll:25
erdnussmus|Erdnussmus|fett|610,12,26,50,6,7,8,0.02|EL:15
leinsamen|Leinsamen|fett|500,2,22,37,1.5,27,3.5,0.08|EL:10
chia|Chiasamen|fett|440,4,19,31,0.5,34,3.3,0.04|EL:10
kerne|Sonnenblumenkerne|fett|590,12,21,51,2.6,8.6,4.5,0.01|EL:10
kokosmilch|Kokosmilch|fett|180,2.5,1.7,18,2.3,0.5,16,0.05|kleine Dose:165
mayo|Mayonnaise|fett|700,2.5,1,77,2,0,6,1.2|EL:15
honig|Honig|suess|305,75,0.3,0,75,0,0,0|TL:8
zucker|Zucker|suess|400,100,0,0,100,0,0,0|TL:5
marmelade|Marmelade|suess|245,60,0.4,0.1,58,1,0,0.02|EL:20
nusscreme|Nuss-Nougat-Creme|suess|535,57,6,31,56,3,10,0.1|EL:20
vollmilchschoko|Vollmilchschokolade|suess|535,57,7,31,56,2,18,0.25|Riegel:17
zartbitter|Zartbitterschokolade 70 %|suess|570,34,9,42,29,11,25,0.02|Stück:10
keks|Butterkekse|suess|435,75,7.5,11,22,2.5,7,1|Stück:5
eis|Vanilleeis|suess|200,23,3.5,11,21,0.5,7,0.15|Kugel:60
gummi|Fruchtgummi|suess|340,78,6,0.2,50,0,0,0.05|Handvoll:30
chips|Kartoffelchips|suess|530,51,6,33,2.5,4,3,1.5|Schale:40
kuchen|Rührkuchen|suess|390,50,5.5,19,28,1.3,8,0.6|Stück:80
wasser|Mineralwasser|getraenk|0,0,0,0,0,0,0,0.01|Glas:250
kaffee|Kaffee, schwarz|getraenk|2,0.3,0.1,0,0,0,0,0|Tasse:200
cappuccino|Cappuccino|getraenk|38,3.6,2.3,1.6,3.6,0,1,0.08|Tasse:180
tee|Tee, ungesüßt|getraenk|1,0.2,0,0,0,0,0,0|Tasse:250
osaft|Orangensaft|getraenk|44,9.5,0.7,0.2,9,0.3,0,0|Glas:200
schorle|Apfelschorle|getraenk|26,6,0.1,0.1,6,0,0,0.02|Glas:300
cola|Cola|getraenk|42,10.6,0,0,10.6,0,0,0|Glas:330
colazero|Cola ohne Zucker|getraenk|0.3,0,0,0,0,0,0,0.02|Glas:330
bier|Pils|getraenk|43,3,0.5,0,0.2,0,0,0|Flasche:330
wein|Wein, trocken|getraenk|80,2,0.1,0,0.7,0,0,0|Glas:150
pizza|Pizza Margherita|gericht|235,29,10,8.5,3,2,4,1.2|ganze Pizza:330
doener|Döner im Brot|gericht|215,20,12,9.5,2.5,2,3.5,1.2|Stück:380
burger|Cheeseburger|gericht|260,26,14,11,5.5,1.5,5,1.3|Stück:150
currywurst|Currywurst|gericht|225,9,10,17,7,0.8,6,2|Portion:220
sushi|Sushi, gemischt|gericht|150,27,5.5,2,4,0.8,0.4,0.9|8 Stück:220
lasagne|Lasagne|gericht|140,12,7.5,7,3,1,3.3,0.8|Portion:350
bolognese|Bolognese-Sauce|gericht|105,5.5,7.5,5.8,3.8,1.2,2.2,0.8|Portion:200
spagbolo|Spaghetti Bolognese|gericht|135,16.5,7,4.2,2.3,1.5,1.5,0.5|Teller:400
carbonara|Spaghetti Carbonara|gericht|210,22,8.5,9.5,1,1.2,4.3,0.8|Teller:350
nudelntomate|Nudeln mit Tomatensauce|gericht|120,21,4,2,3,1.8,0.3,0.5|Teller:400
chili|Chili con Carne|gericht|110,8.5,8.5,4.3,2.5,3,1.6,0.8|Teller:350
gulasch|Rindergulasch|gericht|115,4,13,5.2,2,0.7,1.9,0.8|Portion:300
frikadelle|Frikadelle|gericht|240,8.5,17,15.5,1.5,0.7,5.7,1.4|Stück:100
schnitzel|Schnitzel, paniert|gericht|235,14,18,12,1,0.8,2.3,1|Stück:180
kaesespaetzle|Käsespätzle|gericht|220,23,10,9.5,1.5,1.3,5.2,1|Portion:300
kartoffelpueree|Kartoffelpüree|beilage|85,12.5,2,2.9,1.3,1.4,1.7,0.5|Portion:200
kartoffelsalat|Kartoffelsalat|gericht|135,14,2,7.6,1.8,1.5,0.8,0.8|Portion:200
nudelauflauf|Nudelauflauf|gericht|165,18,7.5,6.8,2.3,1.2,3.3,0.8|Portion:350
huehnersuppe|Hühnersuppe mit Nudeln|gericht|45,4.5,3.8,1.2,0.7,0.5,0.3,0.7|Teller:350
linsensuppe|Linseneintopf|gericht|75,10,4.8,1.5,1.5,3,0.4,0.8|Teller:350
sojasauce|Sojasauce|sonst|70,7,9,0,3,0,0,15|EL:15
senf|Senf|sonst|110,6,6,5.5,4,3.5,0.4,4|TL:8
ketchup|Ketchup|sonst|102,23,1.2,0.1,22,0.7,0,1.8|EL:17
bruehe|Gemüsebrühe|sonst|4,0.6,0.2,0.1,0.3,0,0,0.9|Tasse:250
curry|Currypaste|sonst|130,13,2.5,7,8,4,0.8,6|EL:15
`;
const FOODS = (RAW.trim() + '\n' + MEHR).split('\n').map(l => {
  const [id, n, cat, k, por] = l.split('|');
  return { id, n, cat, k: k.split(',').map(Number), por: por.split(';').map(p => { const i = p.lastIndexOf(':'); return [p.slice(0, i), +p.slice(i + 1)] }), liq: cat === 'getraenk' || /milch$/.test(id) && id !== 'kokosmilch' };
});

// Eigene Rezepte. m: f=Frühstück h=Hauptgericht s=Snack, d: vegan/veggie/alles, Mengen für `por` Portionen
const RECIPES = [
 {id:'r1',n:'Beeren-Hafer über Nacht',m:'f',d:'vegan',min:10,por:2,ing:[['hafer',100],['sojamilch',250],['beeren',160],['chia',20],['mandeln',20]],st:['Haferflocken, Chia und Sojadrink in einem Glas verrühren.','Abgedeckt mindestens vier Stunden kalt stellen.','Vor dem Essen umrühren, Beeren und gehackte Mandeln darauf geben.']},
 {id:'r2',n:'Skyr mit Apfel und Walnuss',m:'fs',d:'veggie',min:5,por:1,ing:[['skyr',250],['apfel',120],['walnuss',15],['honig',8]],st:['Apfel in feine Stifte schneiden.','Skyr mit einem Spritzer Wasser glatt rühren.','Apfel, Nüsse und Honig darüber verteilen.']},
 {id:'r3',n:'Spinat-Omelett mit Feta',m:'fh',d:'veggie',min:12,por:1,ing:[['ei',165],['spinat',80],['feta',40],['tomate',80],['olivenoel',5]],st:['Spinat in der Pfanne mit dem Öl zusammenfallen lassen.','Eier verquirlen, darüber gießen und bei kleiner Hitze stocken lassen.','Feta und Tomate auf eine Hälfte geben, zuklappen und servieren.']},
 {id:'r4',n:'Avocadobrot mit Kichererbsen',m:'fh',d:'vegan',min:10,por:2,ing:[['vollkornbrot',200],['avocado',120],['kichererbsen',120],['zitrone',15],['tomate',100]],st:['Brot rösten.','Avocado mit Kichererbsen und Zitronensaft grob zerdrücken, würzen.','Auf das Brot streichen und mit Tomate belegen.']},
 {id:'r5',n:'Bananen-Pfannkuchen',m:'f',d:'veggie',min:15,por:2,ing:[['banane',240],['ei',165],['hafer',80],['heidelbeere',100],['rapsoel',8]],st:['Banane, Eier und Haferflocken fein pürieren. Fünf Minuten quellen lassen.','Kleine Fladen im Öl bei mittlerer Hitze von beiden Seiten backen.','Mit Heidelbeeren anrichten.']},
 {id:'r6',n:'Rotes Linsencurry',m:'h',d:'vegan',min:30,por:4,ing:[['rotelinsen',280],['kokosmilch',330],['passata',400],['spinat',160],['zwiebel',80],['curry',45],['reis',600]],st:['Zwiebel würfeln und mit der Currypaste anschwitzen.','Linsen, passierte Tomaten, Kokosmilch und 400 ml Wasser zugeben. 15 Minuten köcheln.','Spinat unterheben, abschmecken und mit Reis servieren.']},
 {id:'r7',n:'Zitronenhähnchen vom Blech',m:'h',d:'alles',min:40,por:2,ing:[['haehnchen',320],['kartoffel',400],['brokkoli',300],['olivenoel',20],['zitrone',30],['knoblauch',6]],st:['Ofen auf 200 Grad Umluft vorheizen.','Kartoffeln in Spalten mit der Hälfte des Öls 15 Minuten backen.','Hähnchen und Brokkoli mit Zitrone, Knoblauch und restlichem Öl mischen, dazugeben und 18 Minuten garen, bis das Fleisch durch ist.']},
 {id:'r8',n:'Lachs auf Gurken-Quinoa',m:'h',d:'alles',min:25,por:2,ing:[['lachs',250],['quinoa',360],['gurke',250],['joghurt',120],['zitrone',20],['olivenoel',5]],st:['Lachs im Öl auf der Hautseite sechs Minuten braten, wenden, zwei Minuten ziehen lassen.','Gurke würfeln und mit Quinoa und der Hälfte der Zitrone mischen.','Joghurt mit dem Rest Zitrone verrühren und dazu reichen.']},
 {id:'r9',n:'Kürbissuppe mit weißem Schaum',m:'h',d:'vegan',min:35,por:4,ing:[['kuerbis',900],['karotte',200],['zwiebel',80],['kokosmilch',165],['bruehe',800],['kerne',40],['vollkornbrot',200]],st:['Gemüse grob würfeln und in der Brühe 20 Minuten weich kochen.','Fein pürieren. Zwei Drittel der Kokosmilch einrühren.','Restliche Kokosmilch aufschlagen, mit Kernen auf die Suppe geben. Brot dazu.']},
 {id:'r10',n:'Bohnen-Chili mit Mais',m:'h',d:'vegan',min:35,por:4,ing:[['kidney',500],['mais',280],['passata',800],['paprika',320],['zwiebel',160],['olivenoel',15],['reis',500]],st:['Zwiebel und Paprika im Öl anbraten.','Tomaten zugeben, mit Kreuzkümmel, Paprika und Chili würzen, 15 Minuten köcheln.','Bohnen und Mais erhitzen und mit Reis servieren.']},
 {id:'r11',n:'Zucchini-Nudelpfanne mit Garnelen',m:'h',d:'alles',min:20,por:2,ing:[['garnelen',250],['zucchini',400],['nudeln',250],['tomate',200],['knoblauch',9],['olivenoel',15]],st:['Zucchini in lange Streifen hobeln.','Knoblauch und Garnelen im Öl drei Minuten braten.','Tomaten, Zucchini und Nudeln zugeben und kurz durchschwenken.']},
 {id:'r12',n:'Knuspertofu mit Erdnusssoße',m:'h',d:'vegan',min:25,por:2,ing:[['tofu',300],['brokkoli',300],['karotte',160],['erdnussmus',40],['sojasauce',30],['rapsoel',10],['vollkornreis',300]],st:['Tofu würfeln, trocken tupfen und im Öl rundum knusprig braten.','Gemüse fünf Minuten dämpfen.','Erdnussmus mit Sojasauce und heißem Wasser glatt rühren, alles auf dem Reis anrichten.']},
 {id:'r13',n:'Puten-Wrap mit Krautsalat',m:'h',d:'alles',min:15,por:2,ing:[['wrap',124],['pute',240],['kohl',200],['karotte',80],['joghurt',100],['rapsoel',8]],st:['Kohl und Karotte fein raspeln und mit Joghurt, Salz und Pfeffer durchkneten.','Pute in Streifen im Öl durchbraten.','Alles in die erwärmten Fladen rollen.']},
 {id:'r14',n:'Ofen-Süßkartoffel mit Hüttenkäse',m:'h',d:'veggie',min:50,por:2,ing:[['suesskartoffel',600],['huettenkaese',300],['paprika',160],['kerne',20],['salat',80]],st:['Süßkartoffeln einstechen und bei 200 Grad etwa 45 Minuten backen.','Paprika fein würfeln und unter den Hüttenkäse rühren.','Kartoffeln aufbrechen, füllen, Kerne darüber und Salat dazu.']},
 {id:'r15',n:'Auberginen-Hack-Pfanne',m:'h',d:'alles',min:30,por:3,ing:[['hack',375],['aubergine',500],['passata',400],['zwiebel',80],['joghurt',150],['olivenoel',10]],st:['Aubergine würfeln und im Öl kräftig anbraten, herausnehmen.','Hack mit Zwiebel krümelig braten.','Tomaten und Aubergine zugeben, zehn Minuten schmoren und mit Joghurt servieren.']},
 {id:'r16',n:'Thunfisch-Bohnen-Salat',m:'h',d:'alles',min:10,por:2,ing:[['thunfisch',280],['kidney',250],['paprika',160],['zwiebel',40],['salat',100],['olivenoel',15],['zitrone',20]],st:['Bohnen abspülen, Thunfisch abtropfen lassen.','Paprika und Zwiebel fein schneiden.','Alles mit Öl und Zitrone mischen und auf Salat geben.']},
 {id:'r17',n:'Pilz-Gnocchi aus der Pfanne',m:'h',d:'veggie',min:20,por:2,ing:[['gnocchi',400],['champignon',300],['spinat',120],['frischkaese',50],['parmesan',20],['olivenoel',10]],st:['Gnocchi im Öl goldbraun braten.','Pilze zugeben und braten, bis die Flüssigkeit verdampft ist.','Spinat und Frischkäse mit einem Schuss Wasser unterrühren, Parmesan darüber.']},
 {id:'r18',n:'Karotten mit Hummus',m:'s',d:'vegan',min:5,por:1,ing:[['karotte',160],['hummus',50]],st:['Karotten in Stifte schneiden.','Mit Hummus dippen.']},
 {id:'r19',n:'Schoko-Quark mit Banane',m:'s',d:'veggie',min:5,por:1,ing:[['quark',200],['banane',80],['zartbitter',10]],st:['Quark mit etwas Wasser cremig rühren.','Banane in Scheiben unterheben und Schokolade darüber raspeln.']},
 {id:'r20',n:'Dattel-Nuss-Kugeln',m:'s',d:'vegan',min:15,por:6,ing:[['datteln',160],['mandeln',80],['hafer',50],['erdnussmus',30]],st:['Datteln zehn Minuten in heißem Wasser einweichen, abgießen.','Alles fein mixen.','Zwölf Kugeln formen und kalt stellen. Eine Portion sind zwei Stück.']},
 {id:'r21',n:'Tofu-Rührpfanne zum Frühstück',m:'f',d:'vegan',min:12,por:2,ing:[['tofu',300],['tomate',150],['spinat',80],['zwiebel',60],['rapsoel',8],['vollkornbrot',100]],st:['Tofu zerkrümeln und mit Zwiebel im Öl braten.','Mit Kurkuma, Salz und Pfeffer würzen.','Tomate und Spinat kurz mitgaren und mit Brot servieren.']}
];
const ACTS = [['Spazierengehen',3.3],['Zügiges Gehen',4.3],['Wandern',6],['Joggen',8],['Laufen, schnell',10.5],['Radfahren, gemütlich',5],['Radfahren, zügig',8],['Schwimmen',6.5],['Krafttraining',5],['Yoga',2.8],['Pilates',3],['Tanzen',5],['Fußball',7.5],['Tennis',7],['Klettern',6.5],['Rudern',7],['Crosstrainer',5.5],['Seilspringen',11],['Hausputz',3.3],['Gartenarbeit',4]];
const FASTS = [
 {id:'12',n:'12 : 12',h:12,t:'Sanfter Einstieg',x:'Zwölf Stunden Pause, meist über Nacht.'},
 {id:'14',n:'14 : 10',h:14,t:'Spätes Frühstück',x:'Zehn Stunden Zeit für drei Mahlzeiten.'},
 {id:'16',n:'16 : 8',h:16,t:'Zwei Hauptmahlzeiten',x:'Der Klassiker mit acht Stunden Essenszeit.'},
 {id:'18',n:'18 : 6',h:18,t:'Für Geübte',x:'Kurzes Essensfenster am Nachmittag.'},
 {id:'20',n:'20 : 4',h:20,t:'Sehr kurzes Fenster',x:'Nur mit Erfahrung und guter Planung.'},
 {id:'52',n:'5 : 2',h:24,t:'Zwei leichte Tage',x:'An zwei Tagen pro Woche isst du etwa ein Viertel deines Ziels.',light:[1,4]},
 {id:'61',n:'6 : 1',h:24,t:'Ein leichter Tag',x:'An einem Tag pro Woche isst du etwa ein Viertel deines Ziels.',light:[1]}
];
