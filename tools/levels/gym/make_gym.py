#!/usr/bin/env python3
"""Writes the three greybox levels of the debug build (-bbGym stage|climb|boss). Run: python3 tools/levels/gym/make_gym.py"""
import json, os, sys
sys.dont_write_bytecode = True
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H + '/../check']
from kinds import moves_for
MOVES = [m for m in moves_for(15) if not m.startswith('gun:')] + ['breakaway']
def b(k, x0, x1, y0, y1, **o): return dict(k=k, x0=x0, x1=x1, y0=y0, y1=y1, **o)
def nl(i, x, y=0): return b('nl', x - .5, x + .5, y, y + 1.3, x=x, idx=i, id=f'nl{i}')
def level(name, typ, length, exit, entities, **o):
    L = dict(schema=2, level=15, id='GYM', type=typ, act=5, titleKey='level.15', bpm=120, music='', lengthKL=length, pitY=-6, start=dict(x=2, y=0, facing=1, leader='button'),
             exit=dict(exit, gatedBy='kill:boss'), hush=dict(mode='off'), moves=MOVES, **o, entities=entities)
    for i, e in enumerate(L['entities']): e.setdefault('id', f'g{i}')
    with open(f'{H}/gym_{name}.json', 'w') as f: f.write(json.dumps(L, indent=0) + '\n')
level('stage', 'stage', 110, dict(x0=107, x1=110, y0=-1, y1=4), [
    b('floor', -5, 20, -20, 0), nl(0, 4), b('wall', 12, 12.6, 160 / 185.19, 9), b('gate', 17, 17.4, 0, 9, opensBy='dash'),
    b('zip', 19, 31, 2.6, 1.9), b('floor', 30, 60, -20, 0), b('cloth', 38, 40, 0, 3.6), b('ledge', 40, 52, 3.3, 3.6, oneWay=True), b('fan', 41, 50, 3.6, 9, pxPtS=-150),
    b('mover', 60, 62, -.3, 0, far=5, beats=8), b('floor', 68, 120, -20, 0), nl(1, 70), b('ledge', 74, 79, 420 / 185.19 - .3, 420 / 185.19, oneWay=True), dict(k='coralTarget', x=82, y=4),
    b('dummy', 96, 98.6, 0, 3.2, id='boss', hp=400), b('gate', 104, 104.4, 0, 9, opensBy='kill:boss')],
    camera=dict(mode='stage', screens=[dict(id='fight', x0=90, y0=-.9)]), pitRules=[dict(x0=20, x1=68, mode='bell', putBack='lastGround', safeS=1.2)],
    boss=dict(phases=[dict(id='one'), dict(id='two')], arena=dict(x0=90, x1=100.3)))
level('climb', 'climb', 10.3, dict(x0=0, x1=10.3, y0=29, y1=34), [
    b('floor', 0, 10.3, -6, 0), b('wall', -1, 0, 0, 40, wall=True), b('wall', 10.3, 11.3, 0, 40, wall=True), nl(0, 1.5), dict(k='rope', x=5, y0=1.2, y1=7, swingS=1.6),
    b('ledge', 6.5, 10.3, 7, 7.3, oneWay=True), b('ledge', 0, 3.4, 7, 7.3, oneWay=True), b('cloth', 0, .8, 7.3, 11), b('ledge', .8, 9.3, 11.9, 12.2, oneWay=True), nl(1, 5, 12.2), b('wall', 2.2, 2.6, 15, 20, wall=True), b('wall', 5.4, 5.8, 13.8, 20, wall=True),
    b('ledge', 5.8, 10.3, 19.7, 20, oneWay=True), b('ledge', 0, 5, 22, 22.3, oneWay=True), b('ledge', 5, 10.3, 24.2, 24.5, oneWay=True), b('dummy', 7, 9, 24.5, 27, id='boss'),
    b('gate', 0, 10.3, 27.6, 27.9, opensBy='kill:boss'), b('ledge', 0, 4.4, 26.1, 26.4, oneWay=True), b('ledge', 5.4, 9, 28.7, 29, oneWay=True)],
    camera=dict(mode='climb', x0=0, x1=10.3), boss=dict(phases=[dict(id='one'), dict(id='two')]))
level('boss', 'boss', 50, dict(x0=47, x1=50, y0=-1, y1=4, card='mother'), [
    b('floor', -5, 55, -20, 0), nl(0, 4), b('ledge', 22, 24, 1.4, 1.7, oneWay=True, inPhase=['one']), b('ledge', 25, 28, 2, 2.3, oneWay=True, inPhase=['two']),
    b('dummy', 27, 29.6, 0, 3.4, id='boss'), b('gate', 31, 31.4, 0, 9, opensBy='kill:boss')],
    camera=dict(mode='fixed', screens=[dict(id='one', phase='one', x0=20.5, y0=-.9), dict(id='two', phase='two', x0=20.5, y0=-.9, y1=3)]), pocketPick=True,
    cards=[dict(id='mother', kind='story', s=4, textKey='cut.hip')], awards=[dict(id='r1', rule='noBells')], boss=dict(phases=[dict(id='one'), dict(id='two')]))
