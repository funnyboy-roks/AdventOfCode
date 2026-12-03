import { read, readEx, time, debug, assert_eq } from './util.ts';
import Vec from './util/Vec.ts';
import Grid from './util/Grid.js';
import './util/prototype-shenanigans.js';
import './types.d.ts';

await readEx();
await read();

/** @type string **/
let data;

// 00:12:57
const partOne = () => {
    const g = data.lines().map(s => s.split``)
    const grid = new Grid(g[0].length, g.length, (x, y) => g[y][x] === '#');
    let num = 0;
    for (let x = 0; x < grid.width; ++x) {
        for (let y = 0; y < grid.height; ++y) {
            let item = grid.get(x, y);
            if (!item.value) continue;
            console.debug({ x, y });

            for (let d = 1; (x + d) < grid.width && (y + d) < grid.height; ++d) {
                if (grid.get(x + d, y).value && grid.get(x, y + d).value && grid.get(x +d, y+d).value) {
                    num += 1;
                    console.debug('match', d);
                }
            }
        }
    }
    console.log(num);
};

// 00:28:07
const partTwo = () => {
    const g = data.lines().map(s => s.split``)
    const grid = new Grid(g[0].length, g.length, (x, y) => g[y][x] === '#');
    let num = 0;
    const found = new Set();
    for (let y = 0; y < grid.height; ++y) {
        for (let x = 0; x < grid.width; ++x) {
            let i = grid.get(x, y);
            if (!i.value) continue;
            console.debug({ x, y });

            for (let dy = 0; (y + dy) < grid.height; ++dy) {
                for (let dx = 0; (x + dx) < grid.width; ++dx) {
                    if (dy === 0 && dx === 0) continue;
                    const x2 = x + dx;
                    const y2 = y + dy;
                    let i2 = grid.get(x2, y2);
                    if (!i2.value) continue;

                    console.debug({dx, dy});

                    if (
                        x - dy >= 0
                        && grid.get(x2, y2).value
                        && grid.get(x -dy, y +dx)?.value
                        && grid.get(x -dy + dx, y +dx + dy)?.value
                    ) {
                        num += 1
                        found.add('' + [[x, y], [x2, y2], [x -dy, y +dx], [x -dy + dx, y +dx + dy]].map(x => '' + x).sorted());
                        console.debug('----------')
                    }
                }
            }
        }
    }
    console.debug(found);
    console.log(found.size);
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
