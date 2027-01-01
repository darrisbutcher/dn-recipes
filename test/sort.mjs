// Sorting the text of a written recipe into the form. Needs nothing running: node test/sort.mjs
import fs from 'fs';
const src=fs.readFileSync(new URL('../src/original.html',import.meta.url),'utf8').match(/<script id="logic">([\s\S]*?)<\/script>/)[1];
const sort=new Function(src+';return sortRecipe')();let bad=0;
const is=(n,text,w)=>{const g=sort(text);for(const k in w)if(g[k]!==w[k]){bad++;console.log('FAIL',n,k,'\n got ',JSON.stringify(g[k]),'\n want',JSON.stringify(w[k]))}else console.log('ok  ',n,k)};
is('printed, with headings',`Banana Bread
Serves 8
INGREDIENTS
1½ cups all-purpose flour,
sifted
3 ripe bananas
1 tsp baking soda
Salt
DIRECTIONS
1. Preheat oven to 350°F. Grease a
loaf pan.
2. Mash bananas.
Bake 1 hour.`,{name:'Banana Bread',servings:8,ingredients:'1 1/2 cups all-purpose flour, sifted\n3 ripe bananas\n1 tsp baking soda\nSalt',steps:'1. Preheat oven to 350°F. Grease a loaf pan.\n2. Mash bananas.\nBake 1 hour.'});
is('card without headings',`Grandma's chili
2 lb ground beef
l onion, diced
I cup water
11/2 tsp cumin
salt and pepper
Brown the beef with the onion
and drain.
Add everything else and simmer
1 hour. Serve hot.`,{name:"Grandma's chili",servings:0,ingredients:'2 lb ground beef\n1 onion, diced\n1 cup water\n1 1/2 tsp cumin\nsalt and pepper',steps:'Brown the beef with the onion and drain.\nAdd everything else and simmer 1 hour. Serve hot.'});
is('parts, notes and amounts on their own line',`Recipe for: Lemon Cake
From the kitchen of Ann
Prep time: 10 min
Makes 12 servings
Ingredients: 2 eggs
For the glaze:
1 cup
powdered sugar
1 (14 oz) can
milk
Method: Mix all.

Chill.`,{name:'Lemon Cake',servings:12,ingredients:'2 eggs\nFor the glaze:\n1 cup powdered sugar\n1 (14 oz) can milk',steps:'From the kitchen of Ann\nPrep time: 10 min\nMix all.\nChill.'});
is('only ingredients',`2 cups rice\n1 egg`,{name:'',servings:0,ingredients:'2 cups rice\n1 egg',steps:''});
is('only directions, second page',`3. Stir in the milk.\n4) Bake at 350 for\n20 minutes.`,{name:'',ingredients:'',steps:'3. Stir in the milk.\n4) Bake at 350 for 20 minutes.'});
is('serves inside a step is not taken out',`Soup\n1 leek\nDirections\nServes 4 people well with bread`,{servings:0,steps:'Serves 4 people well with bread'});
is('a half read from print',`Y2 cup melted butter`,{ingredients:'1/2 cup melted butter'});
is('nothing',' \n ',{name:'',servings:0,ingredients:'',steps:''});
const mark=new Function(src+';return doubtful')(),got=mark('¥ cup melted butter\n1 cup milk\n1 1/2 cups flour\nV5 tsp salt\ncup sugar\n½ cup oats\nl tsp soda\nAdd cup by cup\nSalt'),want='[?] cup melted butter\n1 cup milk\n1 1/2 cups flour\n[?] tsp salt\n[?] cup sugar\n½ cup oats\nl tsp soda\nAdd cup by cup\nSalt';
if(got!=want){bad++;console.log('FAIL doubtful amounts\n'+got)}else console.log('ok   doubtful amounts');
process.exit(bad?1:0);
