# Gesture Pointer Chatbox (micro:bit V2 only)

This tutorial shows how to add a **logo-touch gesture pointer** to the Robot PU gamepad. Tapping the micro:bit logo picks a word from a grid based on the current pitch/roll tilt. It makes Robot Pu say what you picked from the grid, so Robot PU becomes a chatbox under your control.

> This requires the **micro:bit V2** touch logo. It will not work on V1.

## Objectives

- Understand common data structures and why they matter.
- Learn how to write clean code with the proper choice of data structure.
- Learn how to create a matrix with an **array of arrays**.
- Learn how to make Robot Pu say what you want.

## Why data structures matter

Using common data structures wisely can greatly enhance the performance, readability, and maintainability of your code. It is a foundational skill for any programmer, enabling you to solve complex problems more effectively and efficiently. With proper data structure design, you can control what Robot Pu says and does seamlessly.

Data structures are fundamental concepts in computer science used to organize and manage data efficiently. Using common data structures is crucial for several reasons:

1. **Efficiency** — Common data structures are designed for efficient time and space use. For example, a hash table gives quick lookups and a binary search tree keeps data sorted.
2. **Ease of understanding** — They are well documented and widely understood, making code more readable and easier to maintain.
3. **Proven reliability** — They have been rigorously tested and used in countless applications, reducing the risk of bugs.
4. **Flexibility** — They can be adapted to solve a wide range of problems.
5. **Built-in support** — Most languages and libraries provide built-in functions and methods for them.
6. **Problem solving** — Choosing the right data structure can make your algorithms more efficient.
7. **Resource management** — Efficient data structures help manage memory usage.
8. **Scalability** — They enable your programs to handle large datasets effectively.

## Common data structures

- **Array** — A collection of elements stored in contiguous memory locations. Elements are accessed using an index. Example: `[1, 2, 3, 4, 5]`.
- **Tuple** — An ordered, immutable collection of elements. Example: `(1, 'a', 3.14)`.
- **Matrix** — A two-dimensional array often used for grids or tables. Example:
  ```
  [[1, 2, 3],
   [4, 5, 6],
   [7, 8, 9]]
  ```
- **Linked List** — A sequence of nodes where each node points to the next.
- **Hash Table / Hash Map** — Maps keys to values for fast lookup. Example: `{'key1': 'value1', 'key2': 'value2'}`.
- **Graph** — A collection of nodes connected by edges, used for networks and pathfinding.
- **Stack** — LIFO (Last In, First Out) collection.
- **Queue** — FIFO (First In, First Out) collection.
- **Tree** — A hierarchical structure with a root and child nodes.

## Using an array of arrays to create a text grid

A **matrix** consists of rows and columns, like a table. We can make each row an array. Multiple rows of arrays form a matrix, which we can use as a text grid.

In this example, we create a 4×4 text grid. Each entry stores a sentence for Robot Pu to speak. The grid is an **array of arrays** with 4 rows of sentences.

To learn more about arrays in MakeCode, review the official documentation: [Types — Array](https://makecode.microbit.org/types/array)

## Example code

Add this code to your gamepad project after the main `robotPuGamepad.start()` block. This example is also shared on MakeCode: [Gesture Pointer Example](https://makecode.microbit.org/_EuL5D57KMAoW)

```typescript
let sentences: string[][] = []
let my_word = ""
let r = 0
let c = 0

function add_content() {
    sentences = [
        ["Thank you!", "Nice to meet you!", "please", "you are welcome"],
        ["yes!", "possible", "I am not sure.", "no!"],
        ["How are you?", "What is your name", "My name is PU", "Good Bye"],
        ["Good Morning", "Good afternoon", "Good night", "Happy Birthday!"]
    ]
}

function pick_words() {
    r = Math.round((input.rotation(Rotation.Pitch) + 40) / 20)
    c = Math.round((input.rotation(Rotation.Roll) + 40) / 20)
    if (r >= 0 && r < sentences.length && (c >= 0 && c < sentences[0].length)) {
        my_word = sentences[r][c]
        radio.sendString("#put" + my_word)
    } else {
        radio.sendValue("#pulogo", 1)
    }
}

add_content()
input.onLogoEvent(TouchButtonEvent.Pressed, function () {
    pick_words()
})
```

## How the code works

1. **`sentences`** is an **array of arrays** (a 2-D matrix). The outer array has 4 rows, and each row has 4 strings. This is the text grid.
2. **`add_content()`** fills the `sentences` matrix with the phrases Robot Pu can say.
3. **`pick_words()`** runs when you tap the logo:
   - It reads the gamepad **pitch** (tilt forward/backward) and **roll** (tilt left/right).
   - It converts each angle into a row index `r` and a column index `c`.
   - It checks whether `r` and `c` are inside the 4×4 grid.
   - If they are, it picks `sentences[r][c]` and sends it to Robot Pu with the `#put` prefix.
   - If the gesture points outside the grid, it sends `#pulogo` with value `1`.

## Fun use cases

### Birthday party speech

Replace the `sentences` grid with birthday phrases and turn the gamepad into a party host. Tilt and tap the logo to let Robot Pu announce each line of the show:

```typescript-fragment
sentences = [
    ["Happy Birthday!", "Make a wish!", "Blow out candles!", "Time for cake!"],
    ["You are awesome!", "Let's celebrate!", "Hip hip hooray!", "Give gifts!"],
    ["Open presents!", "Eat more cake!", "Sing with me!", "Dance now!"],
    ["Best party ever!", "Thank you for coming!", "Good night!", "See you soon!"]
]
```

### Talk show

Turn Robot Pu into a talk-show guest or host. Use one column for questions and another for answers, or one row for greetings and another for jokes. Tilt to the topic, tap the logo, and Robot Pu speaks.

### Quiz game

Make a 4×4 answer board. Ask a question aloud, then tilt the gamepad to the answer you want Robot Pu to say. The other players can try to guess which answer will come next.

### Greeting bot

Load the grid with greetings for different times of day and occasions:

```typescript-fragment
sentences = [
    ["Good Morning!", "Good afternoon!", "Good evening!", "Good night!"],
    ["Hello!", "How are you?", "Nice to meet you!", "See you later!"],
    ["Happy Birthday!", "Merry Christmas!", "Happy New Year!", "Happy Halloween!"],
    ["Good luck!", "Well done!", "Thank you!", "You are welcome!"]
]
```

## Try it

1. Add the code to the gamepad micro:bit.
2. Tilt the gamepad and tap the logo.
3. Robot Pu should say the sentence you selected from the 4×4 grid.

## Challenge

Can you expand the `sentences` matrix to 5×5? Try adding more phrases and see how `r` and `c` must stay inside the new grid bounds. Can you design a talk-show script or a birthday speech using the extra space?
