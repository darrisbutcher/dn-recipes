// Ingredient lines for more people. Needs nothing running: node test/scale.mjs
import fs from 'fs';
const src=fs.readFileSync(new URL('../src/original.html',import.meta.url),'utf8').match(/<script id="logic">([\s\S]*?)<\/script>/)[1];
const scale=new Function(src+';return scaleLine')();let bad=0;
const is=(line,k,want)=>{const got=scale(line,k);if(got!==want){bad++;console.log('FAIL',line,'x'+k,'\n got ',got,'\n want',want)}else console.log('ok  ',line,'x'+k)};
for(const[l,k,w]of[
['½ C sugar',1,'½ C sugar'],['½ C sugar',2,'1 C sugar'],['1 1/3 C flour',2,'2⅔ C flour'],['1-1/3 C rice',3,'4 C rice'],['1 cup milk',3,'3 cups milk'],['3/4 tsp salt',4,'3 tsp salt'],['1,000 g rice',2,'2000 g rice'],
['1-2 T dried basil',2,'2-4 T dried basil'],['½ - ¾ C sugar',4,'2 - 3 C sugar'],['3¾ to 4 C flour',2,'7½ to 8 C flour'],
['1 14.5 oz can chicken broth',2,'2 14.5 oz cans chicken broth'],['1 - 15 oz can beans',2,'2 - 15 oz can beans'],['14-ounce can beans',3,'3 × 14-ounce can beans'],['1 pkg dry yeast (2¼ tsp or 7 grams)',2,'2 pkg dry yeast (2¼ tsp or 7 grams)'],
['1 lb chicken breasts, cut into 1-inch cubes',2,'2 lb chicken breasts, cut into 1-inch cubes'],['1 lb. 90% lean ground beef',2,'2 lb. 90% lean ground beef'],['4 carrots, cut ½" slices',2,'8 carrots, cut ½" slices'],
['1 C + 2 T powdered milk',2,'2 C + 4 T powdered milk'],['1 C buttermilk (or use ½ C milk and ½ C sour cream)',2,'2 C buttermilk (or use 1 C milk and 1 C sour cream)'],['1 large onion (or 2 small)',2,'2 large onion (or 4 small)'],['4 C stewed tomatoes (or a 1 quart jar)',2,'8 C stewed tomatoes (or a 2 quart jar)'],['20 dill stalks (2 per quart bottle)',2,'40 dill stalks (2 per quart bottle)'],['2 lbs steaks, 1 lb each steak',2,'4 lbs steaks, 1 lb each steak'],
['a pinch of salt',2,'2 pinches of salt'],['Juice of 2 lemons',2,'Juice of 4 lemons'],['flour 2 cups',2,'flour 4 cups'],['hot sauce, a few drops',4,'hot sauce, a few drops'],['salt to taste',4,'salt to taste'],['For the sauce:',4,'For the sauce:']])is(l,k,w);
console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0);
