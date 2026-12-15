import {describe,it,expect} from 'vitest';
import {Chess} from 'chess.js';
describe('Chess rules',()=>{
 it('starts with 20 legal moves',()=>{const game=new Chess();expect(game.moves()).toHaveLength(20);});
 it('rejects illegal moves',()=>{const game=new Chess();expect(()=>game.move({from:'e2',to:'e5'})).toThrow();});
 it('recognizes checkmate',()=>{const game=new Chess();for(const move of ['f3','e5','g4','Qh4#'])game.move(move);expect(game.isCheckmate()).toBe(true);});
});
