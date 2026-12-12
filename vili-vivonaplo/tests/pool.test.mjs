import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const currentPool=Function(readFileSync(new URL('../bout-entry.js',import.meta.url),'utf8')+';return currentPool')();
const event={source_evidence:{pool_results:[{round:1,opponents:['Másik kör']},{round:2,opponents:['STERMENSZKY Vilmos','Áron','Aron','Béla','Cecil','Dénes']}]},bouts:[{stage:'Csoport 2',opponent:'Bela',my_score:0,their_score:5},{stage:'Csoport 1',opponent:'Cecil',my_score:5,their_score:2}],live_updates:[{phase:'pool',my_score:5,their_score:2,current_text:'2. csoportkör · Befejezett asszó',opponent:'Dénes'}]};
assert.deepEqual([...currentPool(event).names.values()],['Aron','Cecil']);
assert.equal(currentPool({source_evidence:{entries:['X']}}),null);
