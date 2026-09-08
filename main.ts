/**
 * MakeCode blocks for the Robot PU gamepad remote controller.
 */
//% weight=50 color=#b34c00 icon="\uf11b"
//% block="Robot PU Gamepad"
//% groups='["Setup"]'
namespace robotPuGamepad {
    let channel = 166
    let hidden = 160
    let name = "PU"
    let started = false
    let cmd_count = 0
    let x = 0
    let y = 0
    let pitch = 0
    let roll = 0
    let buttonHandlers: (() => void)[] = []

    /**
     * Gamepad B buttons.
     */
    export enum GamepadButton {
        //% block="B0"
        B0 = 0,
        //% block="B1"
        B1 = 1,
        //% block="B2"
        B2 = 2,
        //% block="B3"
        B3 = 3,
        //% block="B4"
        B4 = 4
    }

    function initRadio(): void {
        radio.setGroup(channel)
        basic.showNumber(channel)
        basic.showNumber(channel - hidden)
    }

    function initButtons(): void {
        pins.setPull(DigitalPin.P8, PinPullMode.PullUp)
        pins.setPull(DigitalPin.P13, PinPullMode.PullUp)
        pins.setPull(DigitalPin.P14, PinPullMode.PullUp)
        pins.setPull(DigitalPin.P15, PinPullMode.PullUp)
        pins.setPull(DigitalPin.P16, PinPullMode.PullUp)
    }

    /**
     * Set the default B0-B4 gamepad button controls to default actions.
     */
    //% blockId=robotpu_gamepad_default_button
    //% block="use default button controls"
    //% weight=70 group="Setup"
    export function useDefaultButtonControls(): void {
        buttonHandlers[GamepadButton.B0] = function () {
            radio.sendValue("#puB", 0)
            cmd_count += 1
        }
        buttonHandlers[GamepadButton.B1] = function () {
            radio.sendValue("#puB", 1)
        }
        buttonHandlers[GamepadButton.B2] = function () {
            radio.sendValue("#puB", 2)
        }
        buttonHandlers[GamepadButton.B3] = function () {
            radio.sendValue("#puB", 3)
        }
        buttonHandlers[GamepadButton.B4] = function () {
            radio.sendValue("#puB", 4)
        }
    }

    /**
     * Run code when a gamepad button is pressed.
     * @param id the button, eg: GamepadButton.B0
     */
    //% blockId=robotpu_gamepad_on_button
    //% block="on gamepad button %id pressed"
    //% id.defl=robotPuGamepad.GamepadButton.B0
    //% weight=60 group="Setup"
    export function onButton(id: GamepadButton, handler: () => void): void {
        buttonHandlers[id as number] = handler
    }

    /**
     * Start the Robot PU gamepad. Call this in the on-start block.
     */
    //% blockId=robotpu_gamepad_start
    //% block="start gamepad"
    //% weight=100 group="Setup"
    export function start(): void {
        if (started) return
        started = true
        initRadio()
        initButtons()
        cmd_count = 1

        input.onButtonPressed(Button.A, function () {
            radio.sendValue("#puA", 1)
            channel += 1
            if (channel > 255) {
                channel = 0
            }
            radio.setGroup(channel)
            basic.showNumber(channel)
            basic.showNumber(channel - hidden)
        })

        input.onButtonPressed(Button.B, function () {
            radio.sendValue("#puB", 1)
            channel += -1
            if (channel < 0) {
                channel = 255
            }
            radio.setGroup(channel)
            basic.showNumber(channel)
            basic.showNumber(channel - hidden)
        })

        input.onButtonPressed(Button.AB, function () {
            basic.showNumber(channel)
            radio.sendValue("#puAB", 1)
            radio.sendString("#pun" + name)
            basic.showString(name)
            basic.showNumber(channel - hidden)
        })

        useDefaultButtonControls()

        pins.onPulsed(DigitalPin.P8, PulseValue.High, function () {
            if (buttonHandlers[GamepadButton.B0]) buttonHandlers[GamepadButton.B0]()
        })
        pins.onPulsed(DigitalPin.P13, PulseValue.High, function () {
            if (buttonHandlers[GamepadButton.B1]) buttonHandlers[GamepadButton.B1]()
        })
        pins.onPulsed(DigitalPin.P14, PulseValue.High, function () {
            if (buttonHandlers[GamepadButton.B2]) buttonHandlers[GamepadButton.B2]()
        })
        pins.onPulsed(DigitalPin.P15, PulseValue.High, function () {
            if (buttonHandlers[GamepadButton.B3]) buttonHandlers[GamepadButton.B3]()
        })
        pins.onPulsed(DigitalPin.P16, PulseValue.High, function () {
            if (buttonHandlers[GamepadButton.B4]) buttonHandlers[GamepadButton.B4]()
        })

        control.inBackground(function () {
            while (true) {
                readJoystick()
                readGesture()
                basic.pause(10)
            }
        })
    }

    /**
     * Get the joystick x value (left/right).
     */
    //% blockId=robotpu_gamepad_joystick_x
    //% block="joystick x"
    //% weight=55 group="Setup"
    export function joystickX(): number {
        return (512 - pins.analogReadPin(AnalogPin.P2)) / 512
    }

    /**
     * Get the joystick y value (forward/backward).
     */
    //% blockId=robotpu_gamepad_joystick_y
    //% block="joystick y"
    //% weight=50 group="Setup"
    export function joystickY(): number {
        return (512 - pins.analogReadPin(AnalogPin.P1)) / 512
    }

    /**
     * Send a speed value to the robot.
     * @param speed the speed, eg: 0.5
     */
    //% blockId=robotpu_gamepad_send_speed
    //% block="send speed %speed"
    //% speed.min=-1 speed.max=1
    //% weight=48 group="Setup"
    export function sendSpeed(speed: number): void {
        radio.sendValue("#puspeed", speed)
    }

    /**
     * Send a turn value to the robot. -1 turns left, 1 turns right, 0 is straight.
     * @param turn the turn, eg: 0.5
     */
    //% blockId=robotpu_gamepad_send_turn
    //% block="send turn %turn"
    //% turn.min=-1 turn.max=1 turn.defl=0
    //% weight=47 group="Setup"
    export function sendTurn(turn: number): void {
        radio.sendValue("#puturn", turn)
    }

    /**
     * Send a head pitch value to the robot.
     * @param pitch the pitch, eg: 15
     */
    //% blockId=robotpu_gamepad_send_pitch
    //% block="send pitch %pitch"
    //% weight=46 group="Setup"
    export function sendPitch(pitch: number): void {
        radio.sendValue("#pupitch", pitch)
    }

    /**
     * Send a head roll value to the robot.
     * @param roll the roll, eg: 15
     */
    //% blockId=robotpu_gamepad_send_roll
    //% block="send roll %roll"
    //% weight=45 group="Setup"
    export function sendRoll(roll: number): void {
        radio.sendValue("#puroll", roll)
    }

    /**
     * Send a button action to the robot.
     * @param button the button, eg: GamepadButton.B0
     */
    //% blockId=robotpu_gamepad_send_button
    //% block="send button %button"
    //% weight=44 group="Setup"
    export function sendButton(button: GamepadButton): void {
        radio.sendValue("#puB", button)
    }

    function readJoystick(): void {
        x = joystickX()
        y = joystickY()
        sendTurn(x)
        sendSpeed(y)
    }

    function readGesture(): void {
        pitch = input.rotation(Rotation.Pitch)
        roll = input.rotation(Rotation.Roll)
        sendPitch(pitch)
        sendRoll(roll)
    }

    /**
     * Set the robot name that is announced over radio.
     * @param value the robot name, eg: "PU"
     */
    //% blockId=robotpu_gamepad_set_name
    //% block="set robot name to %value"
    //% weight=90 group="Setup"
    export function setName(value: string): void {
        name = value
        radio.sendString("#pun" + name)
    }

    /**
     * Set the radio channel.
     * @param value the radio channel, eg: 166
     */
    //% blockId=robotpu_gamepad_set_channel
    //% block="set radio channel to %value"
    //% value.min=0 value.max=255 value.defl=166
    //% weight=85 group="Setup"
    export function setChannel(value: number): void {
        channel = value
        radio.setGroup(channel)
        basic.showNumber(channel - hidden)
    }

    /**
     * Get the current radio channel.
     */
    //% blockId=robotpu_gamepad_channel
    //% block="radio channel"
    //% weight=80 group="Setup"
    export function currentChannel(): number {
        return channel
    }
}
