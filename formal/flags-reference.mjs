import assert from 'node:assert/strict';
// Reference model only: no native parser or CLI is invoked.
const layers = ['schema', 'dotenv', 'env', 'dotenv-override', 'argv'];
function* worlds(alphabet, length, prefix = []) {
  if (length === 0) { yield prefix; return; }
  for (const value of alphabet) yield* worlds(alphabet, length - 1, [...prefix, value]);
}
const reference = values => values.findLast(value => value !== undefined);
const overlay = values => {
  const result = new Map();
  for (const value of values) if (value !== undefined) result.set('option', value);
  return result.get('option');
};
const mutants = [
  values => reference([...values.slice(0,4), values[4] ?? values[0]]),
  values => values.findLast(value => value !== undefined && value !== ''),
  values => reference([values[0],values[1],values[3],values[2],values[4]])
];
const failures = mutants.map(() => 0);
let count = 0;
for (const choices of worlds([0,1,2], layers.length)) {
  const values = choices.map((choice, i) => choice === 0 ? undefined : choice === 1 ? '' : layers[i]);
  const expected = reference(values);
  assert.equal(overlay(values), expected);
  mutants.forEach((mutant,i) => { if (mutant(values) !== expected) failures[i]++; });
  count++;
}
assert.equal(count,243);
for (const n of failures) assert.ok(n > 0);
const alphabet = ['', '--', '--flag', '--key=value', 'two words', '雪'];
let tails = 0, lossy = 0;
for(let length=0; length<=4; length++) {
  for (const tail of worlds(alphabet,length)) {
    const invocation = ['atto','index',...tail];
    const projected = invocation.slice(2);
    assert.deepEqual(projected,tail);
    if (JSON.stringify(projected.join(' ').split(' ')) !== JSON.stringify(tail)) lossy++;
    tails++;
  }
}
assert.equal(tails,1555);
assert.ok(lossy > 0);
console.log(JSON.stringify({precedence:count,mutantCounterexamples:failures,forwarding:tails,lossyForwardingCounterexamples:lossy}));
