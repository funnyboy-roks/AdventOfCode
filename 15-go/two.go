package main

import (
	"fmt"
	"os"
	"strings"
	"slices"
)

const (
	DIR_UP = '^'
	DIR_DOWN = 'v'
	DIR_LEFT = '<'
	DIR_RIGHT = '>'
	CRATE_L = '['
	CRATE_R = ']'
	WALL = '#'
	EMPTY = '.'
)

func currentPos(grid [][]rune) (int, int) {
	for y, row := range grid {
		for x, c := range row {
			if c == '@' {
				return x, y
			}
		}
	}
	panic("no")
}

func printGrid(grid [][]rune) {
	for _, row := range grid {
		for _, c := range row {
			fmt.Print(string(c))
		}
		fmt.Println()
	}
}

func indexWithOffset(dx int, dy int, x int, y int, offset int) (int, int) {
	if dx != 0 {
		if dx < 0 {
			offset *= -1
		}
		return x + dx + offset, y + dy
	}

	if dy != 0 {
		if dy < 0 {
			offset *= -1
		}
		return x + dx, y + dy + offset
	}

	panic("unreachable")
}

func checkBoxes(grid [][]rune, lx int, rx int, y, dy int) bool {
	if grid[y + dy][lx] == EMPTY && grid[y + dy][rx] == EMPTY {
		grid[y + dy][lx] = CRATE_L
		grid[y + dy][rx] = CRATE_R
		grid[y][lx] = '.'
		grid[y][rx] = '.'
		return true
	}

	canMove := true

	if grid[y + dy][lx] == WALL || grid[y + dy][rx] == WALL {
		return false
	}

	if grid[y + dy][lx] == CRATE_L {
		if !checkBoxes(grid, lx, rx, y + dy, dy) {
			canMove = false
		}
	}
	if grid[y + dy][lx] == CRATE_R {
		if !checkBoxes(grid, lx - 1, lx, y + dy, dy) {
			canMove = false
		}
	}
	if grid[y + dy][rx] == CRATE_L {
		if !checkBoxes(grid, rx, rx + 1, y + dy, dy) {
			canMove = false
		}
	}

	if canMove {
		grid[y + dy][lx] = CRATE_L
		grid[y + dy][rx] = CRATE_R
		grid[y][lx] = '.'
		grid[y][rx] = '.'
		return true
	} else {
		return false
	}
}

func move(grid [][]rune, dx int, dy int) {
	x, y := currentPos(grid)
	fmt.Printf("x, y = %d, %d\n", x, y);

	next := grid[y + dy][x + dx]
	switch next {
	case CRATE_L, CRATE_R:
		if dx != 0 { // move horizontally
			offset := 0;
			offset_loop: for ;; offset += 1 {
				nx, ny := indexWithOffset(dx, dy, x, y, offset)
				switch grid[ny][nx] {
				case CRATE_L, CRATE_R:
					continue
				case EMPTY:
					break offset_loop
				case WALL:
					return
				}
			}

			nx, ny := indexWithOffset(dx, dy, x, y, offset)

			grid[ny] = append(grid[ny][:nx], grid[ny][nx+1:]...)
			grid[ny] = slices.Insert(grid[ny], x, '.')

			grid[y + dy][x + dx] = '@'
			grid[y][x] = '.'
			fmt.Printf("nx = %d\n", nx)
		} else { // move vertically
			lx, rx := 0, 0
			if next == CRATE_L {
				lx = x
				rx = x + 1
			} else {
				lx = x - 1
				rx = x
			}

			if checkBoxes(grid, lx, rx, y + dy, dy) {
				grid[y + dy][x + dx] = '@'
				grid[y][x] = '.'
			}
		}
	case WALL: return
	case EMPTY:
		grid[y + dy][x + dx] = grid[y][x]
		grid[y][x] = '.'
		return
	}
}

func scoreGrid(grid [][]rune) (out int) {
	out = 0
	for y, row := range grid {
		for x, c := range row {
			if c == CRATE_L {
				out += 100 * y + x;
			}
		}
	}
	return
}

func main() {
	content_bytes, err := os.ReadFile(os.Args[1])
	if err != nil { panic(err) }
	content := string(content_bytes)
	parts := strings.Split(content, "\n\n")
	grid_str, insts_str := parts[0], parts[1]

	grid := [][]rune{}
	for _, line := range strings.Split(grid_str, "\n") {
		line = strings.Replace(line, "O", "[]", -1);
		line = strings.Replace(line, ".", "..", -1);
		line = strings.Replace(line, "#", "##", -1);
		line = strings.Replace(line, "@", "@.", -1);
		grid = append(grid, []rune(line))
	}

	insts := []rune{}
	for _, c := range strings.Replace(insts_str, "\n", "", 0) {
		insts = append(insts, c)
	}

	fmt.Println("grid:")
	printGrid(grid)

	for _, inst := range insts {
		fmt.Println("grid:")
		// printGrid(grid)
		switch inst {
		case DIR_UP:
			fmt.Println("up")
			move(grid, 0, -1)
		case DIR_DOWN:
			fmt.Println("down")
			move(grid, 0, +1)
		case DIR_LEFT:
			fmt.Println("left")
			move(grid, -1, 0)
		case DIR_RIGHT:
			fmt.Println("right")
			move(grid, +1, 0)
		}
	}
	printGrid(grid)

	fmt.Printf("Part One: %d\n", scoreGrid(grid));
}
