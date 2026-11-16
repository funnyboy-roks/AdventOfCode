import java.io.File;

enum class Direction {
    NORTH,SOUTH,EAST,WEST;

    fun left(): Direction {
        return when (this) {
            Direction.NORTH -> Direction.WEST
            Direction.SOUTH -> Direction.EAST
            Direction.EAST -> Direction.NORTH
            Direction.WEST -> Direction.SOUTH
        }
    }

    fun right(): Direction {
        return when (this) {
            Direction.NORTH -> Direction.EAST
            Direction.SOUTH -> Direction.WEST
            Direction.EAST -> Direction.SOUTH
            Direction.WEST -> Direction.NORTH
        }
    }
}

data class Position(val x: Int, val y: Int) {
    fun north() = this.copy(y=y-1)
    fun south() = this.copy(y=y+1)
    fun east() = this.copy(x=x+1)
    fun west() = this.copy(x=x-1)
    fun move(direction: Direction): Position {
        return when (direction) {
            Direction.NORTH -> this.north()
            Direction.SOUTH -> this.south()
            Direction.EAST -> this.east()
            Direction.WEST -> this.west()
        }
    }

    fun <T>get_in(a: List<List<T>>) = a[this.y][this.x]
    fun <T>set_in(a: MutableList<MutableList<T>>, t: T) {
        a[this.y][this.x] = t
    }
}

fun find(grid: List<List<Char>>, char: Char): Position {
    grid.forEachIndexed { y, row ->
        row.forEachIndexed { x, c ->
            if (c == char) {
                return Position(x, y)
            }
        }
    }
    throw Exception("Unreachable");
    return Position(0, 0)
}

fun run(grid: List<List<Char>>, lengths: MutableList<MutableList<Int>>, current: Position, direction: Direction, end: Position, cost: Int) {
    if (current.get_in(grid) == '#') return
    // println("Current: " + current);
    if (current.get_in(lengths) != -1 && current.get_in(lengths) < cost) return
    current.set_in(lengths, cost);
    if (current == end) {
        println("End: " + current.get_in(lengths));
        return
    }
    run(grid, lengths, current.move(direction), direction, end, cost + 1);
    if (current.move(direction).get_in(lengths) != -1 && current.move(direction).get_in(lengths) < cost + 1) {
        run(grid, lengths, current.move(direction).move(direction), direction, end, cost + 2);
    }
    run(grid, lengths, current.move(direction.right()), direction.right(), end, cost + 1001);
    run(grid, lengths, current.move(direction.left()), direction.left(), end, cost + 1001);
}

fun main(args: Array<String>) {
    val file = File(args[0]).readLines();
    val grid = file.map { l -> l.toCharArray().map {c -> c} }
    println("grid: " + grid);
    println("start: " + find(grid, 'S'));
    println("end: " + find(grid, 'E'));
    val start = find(grid, 'S');
    val end = find(grid, 'E');
    var lengths = MutableList(grid.size, { _ -> MutableList(grid[0].size, { _ -> -1 }) })
    println("lengths: " + lengths);
    run(grid, lengths, start, Direction.EAST, end, 0);
    println("lengths: " + lengths);

    println("Part One: " + end.get_in(lengths));
}
