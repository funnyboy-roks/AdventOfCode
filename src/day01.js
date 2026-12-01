import { read, readEx, time, debug, assert_eq } from './util.ts';
import Vec from './util/Vec.ts';
import './util/prototype-shenanigans.js';
import './types.d.ts';

await readEx();
await read();

/** @type string **/
let data;

// 00:03:17
const partOne = () => {
    console.log([...data.lines().nums().counts().entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]).prod())
};

// 00:03:37
const partTwo = () => {
    console.log([...data.lines().nums().counts().entries()].sort((a, b) => a[1] - b[1]).slice(0, 3).map(x => x[0]).prod())
};

if (Deno.args[0]) {
	console.log('Sample Data:');
	data = await readEx();
    console.log(data.lines().map(l => '    ' + l).join`\n`)
} else {
	console.log('Real Data');
	data = await read();
}
console.log('Output:');
time(partOne);
time(partTwo);
