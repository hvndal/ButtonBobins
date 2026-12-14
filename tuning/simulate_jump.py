# Simulates the jump constants in tuning/tuning.json at 60 Hz with trapezoidal integration.
# usage: python3 tuning/simulate_jump.py   (prints the table in web-playtest/SPEC.md)
# Trapezoidal (average-velocity) integration at 60 Hz, same constants as the audit.
DT = 1/60
G_RISE, FALL_MULT, V0, VMAX_FALL = 44.0, 1.6, 17.6, 18.0
FLOAT_VY, FLOAT_MULT, CUT, MIN_HOLD_FR = 2.0, 0.5, 0.45, 3

def sim(hold_frames, float_on):
    y, vy, apex_y, apex_t = 0.0, V0, 0.0, 0.0
    frame = 0
    airtime_end = None
    while frame < 600:
        frame += 1
        held = hold_frames is None or frame <= hold_frames
        # release cut applies at the first frame after min hold has passed and the button is up
        if hold_frames is not None and frame == hold_frames + 1 and vy > 0:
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
            airtime_end = frame * DT
            break
    return apex_y, apex_t, airtime_end

for label, hold, fl in [('full jump, float OFF', None, False), ('full jump, float ON', None, True),
                        ('short hop (3-frame tap), float ON', 3, True), ('short hop (3-frame tap), float OFF', 3, False)]:
    a, t, air = sim(hold, fl)
    print(f'{label:36s} apex {a:.3f} KL at {t:.3f} s   airtime {air:.3f} s')
print('forward distance over full airtime, float ON: run 5.0 ->', round(5.0*sim(None,True)[2],2), 'KL; sprint 6.5 ->', round(6.5*sim(None,True)[2],2), 'KL')
print('forward distance over full airtime, float OFF: run ->', round(5.0*sim(None,False)[2],2), 'KL; sprint ->', round(6.5*sim(None,False)[2],2), 'KL')
print('coyote 6 frames =', round(6*DT,3), 's ; buffer 7 frames =', round(7*DT,3), 's')
