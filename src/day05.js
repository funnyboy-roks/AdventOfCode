import { read, readEx, time, assert_eq } from './util.ts';
import Vec from './util/Vec.ts';
import './util/prototype-shenanigans.js';
import './types.d.ts';
import { permutationsWithReplacement } from 'combinatorics';

await readEx();
await read();

/** @type string **/
let data;

// 00:09:42
const partOne = () => {
    const allinsts = data.split` `;
    let nums = new Set();
    for (let i = 0; i <= 3; ++i) {
    for (const insts of permutationsWithReplacement(allinsts, i)) {
        console.debug(insts);
        let n = 0n;
        for (let inst of insts) {
            inst = inst.substr(1, inst.length - 2);
            if (inst.startsWith('*')) {
                n *= BigInt(inst.substr(1));
            } else if (inst.startsWith('/')) {
                n /= BigInt(inst.substr(1));
            } else if (inst.includes('->')) {
                const [a, b] = inst.split('->');
                n = BigInt(n.toString().replaceAll(a, b));
            } else if (inst === 'oct') {
                n = BigInt(n.toString(8))
            } else if (inst === 'bksp') {
                n /= 10n;
            } else {
                n = n * 10n + BigInt(inst);
            }
        }
        console.debug(n);
        nums.add(n);
    }
    }
    console.debug(nums);
    console.log([...nums].sum(0n));
};

const applyInstructions = (n, insts) => {
    return new Set(insts.map(inst => {
        if (inst.startsWith('*')) {
            return n * BigInt(inst.substr(1));
        } else if (inst.startsWith('/')) {
            return n / BigInt(inst.substr(1));
        } else if (inst.includes('->')) {
            const [a, b] = inst.split('->');
            return BigInt(n.toString().replaceAll(a, b));
        } else if (inst === 'oct') {
            return BigInt(n.toString(8))
        } else if (inst === 'bksp') {
            return n / 10n;
        } else {
            return n * 10n + BigInt(inst);
        }
    }).map(nn => nn > 9999 ? n : nn));
};

// 00:22:43
const partTwo = () => {
    const allinsts = data.split` `.map(inst => inst.substr(1, inst.length - 2));
    let values = new Set([0n]);
    for (let i = 1; i <= 10000; ++i) {
        const nv = new Set([...values]);
        for (const v of values) {
            const ap = applyInstructions(v, allinsts);
            for (const a of ap) {
                nv.add(a);
            }
        }
        const psum = [...values].sum(0n);
        values = nv;
        let sum = [...values].sum(0n);
        console.debug(values);
        console.debug(sum);
        if (psum === sum) {
            break;
        }
    }
    console.log([...values].sum(0n));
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
