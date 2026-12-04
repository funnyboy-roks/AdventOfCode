import { read, readEx, time, debug, assert_eq } from './util.ts';
import Vec from './util/Vec.ts';
import './util/prototype-shenanigans.js';
import './types.d.ts';
import { permutationsWithReplacement } from 'combinatorics';

await readEx();
await read();

/** @type string **/
let data;

// 00:20:57
const partOne = () => {
    let n = 0;
    it: for (const l of data.lines()) {
        const re = new RegExp(l.replaceAll('?', '.'));
        for (let i = 1; i <= l.length; ++i) {
            console.debug({ i });
            for (const c of permutationsWithReplacement('roygbv'.split``, i)) {
                let comb = '';
                while (comb.length < l.length) {
                    comb += c.join``;
                }
                console.debug(re, '<=>', c.join``);
                comb = comb.substr(0, l.length);
                if (re.test(comb)) {
                    console.debug(c.join``);
                    n += c.length;
                    continue it;
                }
            }
        }
        throw l
    }
    console.log(n);
};

const matchingString = (pattern, string) => {
    const p = [...pattern];
    const s = [...string];
    for (let i = 0; i < s.length; ++i) {
        if (p[i % p.length] === s[i]) {
            continue;
        }
        if (p[i % p.length] === '?') {
            p[i % p.length] = s[i];
            continue;
        }
        if (s[i] === '?') {
            s[i] = p[i % pattern.length];
            continue;
        }
        return null;
    }
    return s.join``;
};

// 00:40:56
const partTwo = () => {
    const l = data.lines().join``;
    for (let i = 1; i < l.length; ++i) {
        const sub = l.substr(0, i);
        const s = matchingString(sub, l);
        if (s) {
            console.log({s, i});
            break;
        }
    }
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
