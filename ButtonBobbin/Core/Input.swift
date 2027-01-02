import Foundation

/// Button bits of one fixed step, the same values as the browser's recorded routes.
struct Buttons {
    static let left = 1, right = 2, up = 4, down = 8, jump = 16, special = 32
    static let throwBtn = 64, swap = 128, pause = 256, purr = 512, aimLock = 1024
}

struct StepInput: Equatable, Sendable {
    var mask = 0
    var axisX = 0.0
    var axisY = 0.0            // positive is down
    var throwDir = 0           // 0 forward, 1 lob, 2 down

    /// `upJumps`: Up alone is a jump, as in the browser. Not where Up means climb, Rise and Toss (levels with a header).
    /// Merges the held buttons and sticks of every device the way game.js mergeInputs does.
    static func merge(buttons: Int, sticksX: [Double], sticksY: [Double], deadzone: Double, pounceMin: Double, upJumps: Bool = true) -> StepInput {
        var mask = buttons & ~Buttons.down
        var axX = 0.0, axY = 0.0
        let digX = Double(((buttons & Buttons.right) != 0 ? 1 : 0) - ((buttons & Buttons.left) != 0 ? 1 : 0))
        let digY = (buttons & Buttons.down) != 0 ? 1.0 : 0.0
        for c in sticksX + [digX] where abs(c) > abs(axX) { axX = c }
        for c in sticksY + [digY] where abs(c) > abs(axY) { axY = c }
        mask &= ~(Buttons.left | Buttons.right)
        if axX > deadzone { mask |= Buttons.right } else if axX < -deadzone { mask |= Buttons.left }
        if axY >= pounceMin { mask |= Buttons.down }
        if upJumps && mask & Buttons.up != 0 && mask & Buttons.throwBtn == 0 { mask |= Buttons.jump }
        let stickUp = axY <= -pounceMin
        let dir = (mask & Buttons.up != 0 || stickUp) ? 1 : (mask & Buttons.down != 0 ? 2 : 0)
        return StepInput(mask: mask, axisX: axX, axisY: axY, throwDir: dir)
    }
}
