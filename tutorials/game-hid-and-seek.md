# Hide and Seek with Robot Pu

Robot Pu has grown up and become quite rebellious. He occasionally evades radio control and has fun hiding in secret places. Let’s track down his new radio channel and catch him!

## Objectives

- Practice the radio commands
- Learn efficient algorithms for searching
- Learn design skills for communication protocols

## Materials needed

- **Robot Pu** running a program that randomly drifts radio channels every 5 minutes
- Download the special hex file from the [Robot Gyms lesson](https://robotgyms.com/courses/the-story-of-pu-book-3-growth/lessons/growing-with-robot-pu/topic/hide-and-seek-with-pu/), then upload it to the micro:bit in Robot Pu’s head
- **Gamepad** micro:bit
- The `pxt-robotpu-gamepad` extension loaded in the gamepad project

## Steps

1. **Set up the gamepad:** Add the `pxt-robotpu-gamepad` extension and configure the channel.
2. **Activate Robot Pu:** Power on the robot and let it start drifting channels.
3. **Loop through channels:** Use the gamepad to scan all radio channels. For each channel, send a command to Robot Pu asking it to talk and walk in circles.
4. **Detect a response:** Monitor Robot Pu. If it starts talking and walking in circles, stop the scan and record the channel number.
5. **Retrieve the channel number:** This is the channel you need to use for communication.
6. **Set the detected channel:** Use the gamepad to control Robot Pu normally. If it stops responding, run the scanning program again.

> **Search challenge:** This example uses a simple brute-force scan. Can you make it faster? Try thinking about a binary search or divide-and-conquer approach.

## Example code

This gamepad project uses the **Robot PU Gamepad** extension for the default controls, then adds a shake-triggered channel scanner and a logo-touch phrase picker.

```typescript
let sentences: string[][] = []
let my_word = ""
let name = "Pu"

function add_content() {
    sentences = [
        ["Thank you!", "Nice to meet you!", "please", "your are welcomed"],
        ["yes!", "possible", "I am not sure.", "no!"],
        ["How are you?", "What is your name", "My name is " + name, "Good Bye"],
        ["Good Morning", "Good afternoon", "Good night", "Happy Birthday!"]
    ]
}

function pick_words(row: number, column: number) {
    my_word = sentences[row][column]
}

input.onButtonPressed(Button.AB, function () {
    add_content()
    basic.showString(name)
    basic.showNumber(robotPuGamepad.currentChannel() - 160)
})

input.onGesture(Gesture.Shake, function () {
    for (let index = 0; index <= 255; index++) {
        radio.setGroup(index)
        basic.showNumber(index)
        radio.sendString("#put where are you?")
        radio.sendValue("#puspeed", 2)
        radio.sendValue("#puturn", 0.8)
        basic.pause(3000)
    }
})

input.onLogoEvent(TouchButtonEvent.Pressed, function () {
    let r = Math.round((input.rotation(Rotation.Pitch) + 40) / 20)
    let c = Math.round((input.rotation(Rotation.Roll) + 40) / 20)
    if (r >= 0 && r < sentences.length && c >= 0 && c < sentences[0].length) {
        pick_words(r, c)
        radio.sendString("#put" + my_word)
    } else {
        radio.sendValue("#pulogo", 1)
    }
})

add_content()
robotPuGamepad.setName(name)
robotPuGamepad.setChannel(166)
robotPuGamepad.start()
```

## Code walkthrough

- **`robotPuGamepad.start()`** — sets up the gamepad: radio channel, pull-ups, A/B/AB buttons, external B0–B4 buttons, and the background loop that sends `#puspeed`, `#puturn`, `#pupitch`, and `#puroll`.
- **`robotPuGamepad.setName("Pu")`** — sets the gamepad name and also sends a `#pun` announcement to the robot.
- **`sentences`** — a 4×4 phrase grid. `add_content()` fills the grid; one phrase includes the current `name`.
- **`input.onButtonPressed(Button.AB)`** — refreshes the phrase grid and shows the current name and `currentChannel() - 160` on the display. The extension already sends the name over radio when the gamepad name is set.
- **`input.onGesture(Gesture.Shake)`** — starts the brute-force channel scan. For each `0..255` it sets `radio.setGroup(index)`, shows the index, and sends a prompt plus `turn` and `speed` commands. A 3-second pause gives the robot time to react.
- **`input.onLogoEvent`** — micro:bit V2 only. It uses `pitch` and `roll` to pick a phrase and sends it as `#put<phrase>`. If the tilt is outside the grid, it sends `#pulogo`.

## How the scanning works

- **Shake the gamepad** to start the brute-force scan. It sets the radio group to each channel `0`–`255`, asks Robot Pu to respond, and pauses 3 seconds per channel.
- **Buttons A and B** are handled by the gamepad extension and let you manually change the channel once you find the robot.
- **Button AB** refreshes the phrase grid and shows the current name and channel.
- **P8, P13–P16** send the default `#puB` button commands thanks to the extension.
- The **logo touch** (micro:bit V2 only) picks a phrase from the `sentences` grid based on tilt and sends it with the `#put` prefix.

## More resources

- [Hide and Seek with PU on Robot Gyms](https://robotgyms.com/courses/the-story-of-pu-book-3-growth/lessons/growing-with-robot-pu/topic/hide-and-seek-with-pu/)
