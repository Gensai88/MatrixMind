import { describe,it,expect } from 'vitest';
import { printing,sales,inventory,pesos } from '../applications/business.js';
import { transformShape,animationPoints,numeric,shapes } from '../applications/geometry.js';
import { examples,resizeBusiness } from '../data/applicationExamples.js';
import { formatFraction as fmt,parseFraction } from '../math/fractions.js';

const strings=m=>m.map(row=>row.map(fmt));
const data=id=>structuredClone(examples[id][0]);
describe('Receipt pricing',()=>{
  it.each(['gaussian','jordan'])('solves and checks each receipt using %s',method=>{
    const r=printing(data('printing'),method);
    expect(r.solution.vectors.particular.map(fmt)).toEqual(['70','180']);
    expect(r.verification.checks[0].map(c=>fmt(c.actual))).toEqual(['320','430']);
    expect(r.verification.valid).toBe(true);
  });
  it.each([
    [[[1,1],[2,2]],[5,11],'none'],
    [[[1,1],[2,2]],[5,10],'infinite'],
    [[[1,0,1],[0,1,1]],[5,10],'infinite']
  ])('classifies dependent or insufficient receipts', (units,amounts,type)=>{
    const r=printing({units,amounts});expect(r.solution.system.type).toBe(type);expect(r.verification.valid).toBe(true);
  });
  it('retains negative and fractional solutions',()=>{
    const r=printing({units:[[1,1],[0,3]],amounts:['1/2',3]});
    expect(r.solution.vectors.particular.map(fmt)).toEqual(['-1/2','1']);
  });
  it('rounds currency only for display, even beyond IEEE integer precision',()=>{
    expect(pesos(parseFraction('1/3'))).toBe('₱0.33');
    expect(pesos(parseFraction('9007199254740993.995'))).toBe('₱9,007,199,254,740,994.00');
  });
  it('rejects fractional quantities and negative receipts',()=>{
    expect(()=>printing({units:[[1,'.5'],[0,1]],amounts:[1,2]})).toThrow(/whole/);
    expect(()=>printing({units:[[1,1],[0,1]],amounts:[-1,2]})).toThrow(/nonnegative/);
  });
});
describe('Branch sales',()=>{
  it('matches branch and product ledgers and identifies all three leaders',()=>{
    const r=sales(data('gaming'));
    expect(r.branch.map(fmt)).toEqual(['306000','210000','315000']);
    expect(r.product.map(fmt)).toEqual(['450000','270000','111000']);
    expect(r.counts.map(fmt)).toEqual(['15','18','37']);expect(fmt(r.total)).toBe('831000');
    expect(r.topBranches).toEqual([2]);expect(r.topProducts).toEqual([0]);expect(r.bestSellers).toEqual([2]);
  });
  it('keeps all ties at zero sales',()=>{
    const r=sales({units:[[0,0],[0,0]],prices:[0,3]});
    expect(fmt(r.total)).toBe('0');for(const leaders of [r.topBranches,r.topProducts,r.bestSellers])expect(leaders).toEqual([0,1]);
  });
  it('multiplies fractional prices exactly',()=>{
    const r=sales({units:[[2],[3]],prices:['2/3']});
    expect(r.branch.map(fmt)).toEqual(['4/3','2']);expect(fmt(r.total)).toBe('10/3');expect(fmt(r.product[0])).toBe('10/3');
  });
  it('preserves overlapping data on resize and supports 10 × 10',()=>{
    const expanded=resizeBusiness(data('gaming'),10,10);
    expect(fmt(sales(expanded).total)).toBe('831000');expect(resizeBusiness(expanded,3,3)).toEqual(data('gaming'));
  });
});
describe('Stock ledger',()=>{
  it('matches the example and both sets of totals',()=>{
    const r=inventory(data('inventory'));
    expect(strings(r.final)).toEqual([['17','14','28'],['13','9','23'],['22','18','32']]);
    expect(r.branch.map(fmt)).toEqual(['59','45','72']);expect(r.product.map(fmt)).toEqual(['52','41','83']);
  });
  it.each([[0,2,'3'],[2,0,'7'],[0,0,'5']])('handles deliveries %i, sales %i',(d,s,expected)=>{
    expect(fmt(inventory({initial:[[5]],deliveries:[[d]],sold:[[s]],threshold:3}).final[0][0])).toBe(expected);
  });
  it('distinguishes shortage, zero, threshold equality and healthy stock',()=>{
    const r=inventory({initial:[[0,1,3,5]],deliveries:[[0,0,0,0]],sold:[[2,1,1,0]],threshold:2});
    expect(r.status[0]).toEqual(['Oversold by 2','Out of stock','Low stock','In stock']);expect(fmt(r.final[0][0])).toBe('-2');
  });
  it.each(['initial','deliveries','sold','threshold'])('rejects negative %s',key=>{
    const d=data('inventory');if(key==='threshold')d[key]=-1;else d[key][0][0]=-1;
    expect(()=>inventory(d)).toThrow(/nonnegative/);
  });
});
const point=operations=>transformShape(shapes.Triangle,operations).final[0].map(fmt);
const rotation=angle=>({type:'Rotation',angle}), scale=(x,y)=>({type:'Scaling',x,y}), move=(x,y)=>({type:'Translation',x,y});
describe('Column-vector geometry',()=>{
  it('plots a bounded ratio even when its exact integers exceed floating-point range',()=>{
    const n=10n**350n;
    expect(numeric({numerator:n+1n,denominator:2n*n+3n})).toBeCloseTo(0.5,12);
  });
  it.each([[0,['2','3']],[90,['-3','2']],[180,['-2','-3']],[270,['3','-2']],[360,['2','3']]])('rotates exactly through %i degrees',(a,p)=>expect(point([rotation(a)])).toEqual(p));
  it.each(['X-axis','Y-axis','Origin','y = x','y = -x'])('reflecting twice across %s is identity',axis=>{
    const op={type:'Reflection',axis};expect(point([op,op])).toEqual(['2','3']);
  });
  it('scales both axes independently and keeps rational coordinates',()=>{
    expect(point([scale(2,3)])).toEqual(['4','9']);expect(point([scale('1/3',0)])).toEqual(['2/3','0']);
  });
  it.each([['Horizontal shear',['8','3']],['Vertical shear',['2','7']]])('%s applies the shear factor',(type,p)=>{
    expect(point([{type,k:2}])).toEqual(p);
  });
  it('translates the origin',()=>expect(transformShape(shapes['Custom polygon'],[move(3,1)]).final[0].map(fmt)).toEqual(['3','1']));
  it('left-multiplies successive homogeneous matrices; order matters',()=>{
    const ops=[rotation(90),scale(2,2),move(3,1)];const m=transformShape(shapes.Triangle,ops);
    expect(strings(m.combined)).toEqual([['0','-2','3'],['2','0','1'],['0','0','1']]);
    expect(m.steps.map(s=>s.points[0].map(fmt))).toEqual([['-3','2'],['-6','4'],['-3','5']]);
    expect(point(ops.toReversed())).not.toEqual(point(ops));
  });
  it('marks approximate rotation and preserves radius throughout animation',()=>{
    const m=transformShape(shapes.Triangle,[rotation(45)]);
    expect(m.steps[0].approximate).toBe(true);expect(numeric(m.final[0][0])).toBeCloseTo(-Math.SQRT1_2,10);
    const [p]=animationPoints([[2,3]],[[0,0]],rotation(90),.4);expect(Math.hypot(...p)).toBeCloseTo(Math.sqrt(13),12);
  });
});

it.each([
  [{type:'Reflection',axis:'X-axis'}, ['2','-3']],
  [{type:'Reflection',axis:'Y-axis'}, ['-2','3']],
  [scale(2,2), ['4','6']],
  [move(3,1), ['5','4']],
])('maps (2,3) to the hand-derived coordinates for %o', (operation,expected) => {
  expect(point([operation])).toEqual(expected);
});
