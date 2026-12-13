// Executable finite reference model; not a native launcher or solver proof.
function verifyBatch() {
  const A=0,R=1,N=2;
  let worlds=0,assertions=0,partitions=0,mutants=[0,0,0,0];
  function check(b){assertions++;if(!b)throw Error("batch verdict law failed")}
  function combine(a,b){return Math.max(a,b)}
  function classify(xs){if(xs.length===0)return null;return xs.reduce(combine,A)}
  function oracle(xs){return xs.length===0?null:xs.includes(N)?N:xs.includes(R)?R:A}
  check(classify([])===null);
  for(let length=1;length<=8;length++){
    for(let k=0;k<3**length;k++){
      let x=k;const xs=[];for(let i=0;i<length;i++){xs.push(x%3);x=Math.floor(x/3)}
      worlds++;const expected=oracle(xs);
      check(classify(xs)===expected);
      check(classify([...xs].reverse())===expected);
      check(classify([...xs,...xs])===expected);
      for(let i=0;i<xs.length-1;i++){const swap=[...xs];[swap[i],swap[i+1]]=[swap[i+1],swap[i]];check(classify(swap)===expected)}
      for(let i=1;i<xs.length;i++){partitions++;check(combine(classify(xs.slice(0,i)),classify(xs.slice(i)))===expected)}
      check(combine(expected,A)===expected);
      check(combine(expected,N)===N);
      const wrong=[xs.at(-1),Math.min(...xs),xs.includes(R)?R:xs.includes(N)?N:A,xs.some(v=>v!==A)?R:A];
      wrong.forEach((v,i)=>{if(v!==expected)mutants[i]++});
    }
  }
  check(worlds===9840);
  check(mutants.every(n=>n>0));
  return {worlds,partitions,assertions,mutantCounterexamples:mutants};
}
console.log(JSON.stringify(verifyBatch()));
