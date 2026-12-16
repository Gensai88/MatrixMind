const branches = ['Quezon City','Manila','Makati'];
const hardware = ['PlayStation 5','Nintendo Switch','Gaming Controller'];
export const examples = {
  printing: [
    { products:['Notebook','Sketchbook'], units:[[2,1],[1,2]], amounts:[320,430] },
    { products:['Poster','Sticker sheet','Bookmark'], units:[[1,2,0],[0,1,3],[2,0,1]], amounts:[140,95,175] }
  ],
  gaming: [
    { products:hardware, branches, prices:[30000,15000,3000], units:[[5,8,12],[3,6,10],[7,4,15]] },
    { products:['Headset','Keyboard'], branches:['Cebu','Davao'], prices:['1499.50',2200], units:[[6,3],[3,6]] }
  ],
  inventory: [
    { products:['Mouse','Keyboard','Cable'], branches, initial:[[20,15,30],[15,10,25],[25,20,35]], deliveries:[[5,3,10],[4,2,8],[6,5,12]], sold:[[8,4,12],[6,3,10],[9,7,15]], threshold:10 },
    { products:['Monitor','USB hub'], branches:['Pasig','Taguig'], initial:[[4,5],[3,7]], deliveries:[[1,0],[2,0]], sold:[[7,5],[2,1]], threshold:3 }
  ]
};

export function resizeBusiness(data, rows, cols) {
  const list = (count,fn) => Array.from({length:count},(_,i)=>fn(i));
  const next = {...data,products:list(cols,j=>data.products[j] ?? 'Product '+(j+1))};
  if (data.branches) next.branches=list(rows,i=>data.branches[i] ?? 'Branch '+(i+1));
  if (data.prices) next.prices=list(cols,j=>data.prices[j] ?? '0');
  if (data.amounts) next.amounts=list(rows,i=>data.amounts[i] ?? '0');
  for (const key of ['units','initial','deliveries','sold']) {
    if (data[key]) next[key]=list(rows,i=>list(cols,j=>data[key][i]?.[j] ?? '0'));
  }
  return next;
}
