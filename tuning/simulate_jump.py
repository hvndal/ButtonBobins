# Simulates the jump in tuning/tuning.json at physics.fixedHz with trapezoidal (average-velocity) integration.
# usage: python3 tuning/simulate_jump.py   (prints the table in web-playtest/SPEC.md)
# Every constant is read from tuning/tuning.json, so a tuning change changes this table.
# Release cut: while rising, letting go of jump scales vy by cut.factor. The cut cannot fire
# before cut.minHoldFrames have passed, so a tap of n frames is cut at frame max(n, minHold) + 1.
# Frame counts in tuning.json are 60 Hz reference frames (physics.frameRefHz); K turns them into steps at fixedHz.
# The web playtest engine follows the same rule (see web-playtest/game.js).
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(HERE, 'tuning.json'), encoding='utf-8') as f:
    T = json.load(f)

DT = 1.0 / T['physics']['fixedHz']
K = T['physics']['fixedHz'] / T['physics']['frameRefHz']
V0 = T['jump']['v0KLs']
G_RISE = T['jump']['gRiseKLs2']
FALL_MULT = T['jump']['fallGravityMult']
VMAX_FALL = T['jump']['maxFallKLs']
FLOAT_VY = T['jump']['apexFloat']['vyThresholdKLs']
FLOAT_MULT = T['jump']['apexFloat']['gravityMult']
CUT = T['jump']['cut']['factor']
MIN_HOLD = round(T['jump']['cut']['minHoldFrames'] * K)
COYOTE = T['jump']['coyoteFrames']  # reference frames
BUFFER = T['jump']['bufferFrames']
RUN = T['run']['runKLs']
WALK = T['run']['walkKLs']


def sim(hold_frames, float_on):
    """hold_frames None means jump is held through the whole rise.
    Returns (apex in KL, time to apex in s, airtime in s)."""
    if hold_frames is not None:
        hold_frames = round(hold_frames * K)   # a tap of n reference frames
    cut_frame = None if hold_frames is None else max(hold_frames, MIN_HOLD) + 1
    y, vy, apex_y, apex_t = 0.0, V0, 0.0, 0.0
    airtime = None
    frame = 0
    while frame < 600:
        frame += 1
        held = hold_frames is None or frame <= hold_frames
        if cut_frame is not None and frame == cut_frame and vy > 0:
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
            apex_y, apex_t = y, frame * DT
        if vy < 0 and y <= 0:
            airtime = frame * DT
            break
    return apex_y, apex_t, airtime


if __name__ == '__main__':
    cases = [
        ('full jump, float OFF', None, False),
        ('full jump, float ON', None, True),
        ('short hop (3-frame tap), float ON', 3, True),
        ('short hop (3-frame tap), float OFF', 3, False),
    ]
    for label, hold, fl in cases:
        a, t, air = sim(hold, fl)
        print(f'{label:36s} apex {a:.3f} KL at {t:.3f} s   airtime {air:.3f} s')
    for n in (1, 2, 3, 4):
        a, t, air = sim(n, True)
        print(f'tap of {n} frame(s), float ON: apex {a:.3f} KL at {t:.3f} s   airtime {air:.3f} s')
    print('forward distance over full airtime, float ON: run', RUN, '->', round(RUN * sim(None, True)[2], 2),
          'KL; walk', WALK, '->', round(WALK * sim(None, True)[2], 2), 'KL')
    print('forward distance over full airtime, float OFF: run ->', round(RUN * sim(None, False)[2], 2),
          'KL; walk ->', round(WALK * sim(None, False)[2], 2), 'KL')
    print('coyote', COYOTE, 'reference frames =', round(COYOTE / T['physics']['frameRefHz'], 3), 's ; buffer', BUFFER, 'reference frames =', round(BUFFER / T['physics']['frameRefHz'], 3), 's')
