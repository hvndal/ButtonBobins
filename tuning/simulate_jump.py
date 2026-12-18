# Simulates the jump in tuning/tuning.json (design v3, points) at physics.fixedHz with trapezoidal (average-velocity) integration.
# usage: python3 tuning/simulate_jump.py [cutMinHoldS]  (prints the table in web-playtest/SPEC.md)
# Every constant is read from tuning/tuning.json, so a tuning change changes this table. All lengths are pt (1920 x 1080 frame).
# Release cut: while rising, letting go of jump scales vy by jump.cutFactor. The cut cannot fire before jump.cutMinHoldS has
# passed, so a tap held for n steps is cut at step max(n, minHold) + 1. The web playtest engine follows the same rule.
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(HERE, 'tuning.json'), encoding='utf-8') as f:
    T = json.load(f)

HZ = T['physics']['fixedHz']
DT = 1.0 / HZ
J = T['jump']
V0 = J['launchPtS']
G_RISE = J['gravityRisePtS2']
FALL_MULT = J['fallGravityMult']
VMAX_FALL = J['fallCapPtS']
FLOAT_VY = J['halfGravityUnderPtS']
FLOAT_MULT = J['halfGravityMult']
CUT = J['cutFactor']
MIN_HOLD = round((float(sys.argv[1]) if len(sys.argv) > 1 else J['cutMinHoldS']) * HZ)
RUN = T['run']['speedPtS']


def sim(hold_steps, float_on):
    """hold_steps None means jump is held through the whole rise. Returns (apex pt, time to apex s, airtime s)."""
    cut_step = None if hold_steps is None else max(hold_steps, MIN_HOLD) + 1
    y, vy, apex_y, apex_t = 0.0, V0, 0.0, 0.0
    airtime = None
    step = 0
    while step < 2000:
        step += 1
        held = hold_steps is None or step <= hold_steps
        if cut_step is not None and step == cut_step and vy > 0:
            vy *= CUT
        if vy < 0:
            g = G_RISE * FALL_MULT
        elif float_on and held and abs(vy) < FLOAT_VY:
            g = G_RISE * FLOAT_MULT
        else:
            g = G_RISE
        vy_new = max(vy - g * DT, -VMAX_FALL)
        y += (vy + vy_new) / 2 * DT
        vy = vy_new
        if y > apex_y:
            apex_y, apex_t = y, step * DT
        if vy < 0 and y <= 0:
            airtime = step * DT
            break
    return apex_y, apex_t, airtime


if __name__ == '__main__':
    for label, hold, fl in [('full jump, float ON (spec)', None, True), ('full jump, float OFF', None, False),
                            ('tap (3 steps), float ON', 3, True)]:
        a, t, air = sim(hold, fl)
        print(f'{label:30s} apex {a:.1f} pt at {t:.3f} s   airtime {air:.3f} s')
    for n in (1, 3, 6, 8):
        a, t, air = sim(n, True)
        print(f'tap of {n} step(s), float ON: apex {a:.1f} pt at {t:.3f} s   airtime {air:.3f} s')
    print('running jump distance (float ON): run', RUN, '->', round(RUN * sim(None, True)[2], 1), 'pt (v3: 395)')
