all: build/OneKt.class build/Two.kt.class

build/OneKt.class: One.kt
	mkdir -p build/
	kotlinc -d build One.kt

build/TwoKt.class: Two.kt
	mkdir -p build/
	kotlinc -d build Two.kt
