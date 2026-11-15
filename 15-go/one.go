package main

import (
	"fmt"
	"os"
	"strings"
)

const (
	DIR_UP = '^'
	DIR_DOWN = 'v'
	DIR_LEFT = '<'
	DIR_RIGHT = '>'
	CRATE = 'O'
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
	// for _, row := range grid {
	// 	for _, c := range row {
	// 		fmt.Print(string(c))
	// 	}
	// 	fmt.Println()
	// }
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

func move(grid [][]rune, dx int, dy int) {
	x, y := currentPos(grid)
	fmt.Printf("x, y = %d, %d\n", x, y);

	next := grid[y + dy][x + dx]
	switch next {
	case CRATE:
		for offset := 0; ; offset += 1 {
			nx, ny := indexWithOffset(dx, dy, x, y, offset)
			switch grid[ny][nx] {
			case CRATE:
				continue
			case EMPTY:
				grid[ny][nx] = CRATE;
				grid[y + dy][x + dx] = grid[y][x]
				grid[y][x] = '.'
				return
			case WALL:
				return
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
			if c == CRATE {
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
		printGrid(grid)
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

	fmt.Printf("Part One: %d\n", scoreGrid(grid));
}
