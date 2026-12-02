import { read, readEx, time, debug, assert_eq } from './util.ts';
import Vec from './util/Vec.ts';
import './util/prototype-shenanigans.js';
import './types.d.ts';

await readEx();
await read();

/** @type string **/
let data;

// 00:05:21
const partOne = () => {
    const x = data.split``;
    console.log(x);
    let steps = 'roygbvroygbvr'.split``;
    let current = 0;
    for (const n of x) {
        const i = steps.slice((current % Math.floor(steps.length/2)) + 1).findIndex(c => c === n) + 1;
        console.log(i);
        current += i;
    }
    console.log(current);
};

const l = (x) => {
    let steps = 'roygbvroygbv'.split``;
    let current = 0;
    for (const n of x) {
        const i = steps.slice((current % 6) + 1).findIndex(c => c === n) + 1;
        current += i;
    }
    return current;
}

// 00:12:31
const partTwo = () => {
    let perms = 'roygbv'.split``.permute();
    let max = 0;
    for (const p of perms) {
        const o = data.split``.sortByKey(x => p.indexOf(x));
        const x = l(o);
        console.log({ o, x });
        max = Math.max(max, x);
    }
    console.log(max);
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
