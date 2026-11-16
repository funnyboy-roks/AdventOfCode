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
    fun <T>set_in(a: List<MutableList<T>>, t: T) {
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

data class PathCost(val path: List<Position>, val cost: Int);

fun run(grid: List<List<Char>>, lengths: MutableList<MutableList<Int>>, path: MutableList<Position>, current: Position, direction: Direction, end: Position, cost: Int): List<PathCost> {
    if (current.get_in(grid) == '#') return listOf()
    // println("Current: " + current);
    if (current.get_in(lengths) != -1) {
        if (current.get_in(lengths) < cost) {
            return listOf()
        }
    }
    current.set_in(lengths, cost);
    if (current == end) {
        println("End: " + current.get_in(lengths));
        return listOf(PathCost(path, cost))
    }

    path.add(current);

    var outt = mutableListOf<PathCost>()

    outt.addAll(run(grid, lengths, path.toMutableList(), current.move(direction), direction, end, cost + 1));
    if (current.move(direction).get_in(lengths) != -1 && current.move(direction).get_in(lengths) < cost + 1) {
        outt.addAll(run(grid, lengths, path.toMutableList(), current.move(direction).move(direction), direction, end, cost + 2));
    }
    outt.addAll(run(grid, lengths, path.toMutableList(), current.move(direction.right()), direction.right(), end, cost + 1001));
    outt.addAll(run(grid, lengths, path.toMutableList(), current.move(direction.left()), direction.left(), end, cost + 1001));

    return outt
}

fun backtrack(paths: List<PathCost>, newGrid: List<MutableList<Char>>, cost: Int) {
    for (p in paths) {
        if (p.cost == cost) {
            for (p in p.path) {
                p.set_in(newGrid, 'O');
            }
        }
    }
}

fun printGrid(grid: List<List<Char>>) {
    grid.forEachIndexed { y, row ->
        row.forEachIndexed { x, c ->
            print(c)
        }
        println()
    }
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
    val paths = run(grid, lengths, mutableListOf(), start, Direction.EAST, end, 0);
    println("Paths:\n${ paths.map{p -> p.toString()}.joinToString("\n") }");

    // println("prevs: " + prevs);
    // println("prevs:\n" + prevs.map{row -> row.map{ p -> p.size.toString()}.joinToString(" ")}.joinToString("\n"));

    var newGrid = List(grid.size, { y -> MutableList(grid[0].size, { x -> grid[y][x] }) })
    backtrack(paths, newGrid, end.get_in(lengths))
    printGrid(newGrid);

    println("Part Two: ${paths.filter { p -> p.cost == end.get_in(lengths) }.map { p -> p.path }.flatten().toSet().size + 2}")
}
