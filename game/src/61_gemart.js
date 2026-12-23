// 61_gemart.js — pictures drawn in code for the gem board and the passive tree: engraved icons, cut gems
// (the cut shows the skill's role, the colour its element), carved rune stones, and the seven sins' colours and
// emblems. Everything is cached as small canvases, so a list of a hundred gems costs one drawing each.
'use strict';
(function () {
  const TAU = Math.PI * 2;
  const mix = G.mix, rgba = G.rgba;

  // ------------------------------------------------------------------ icons (box -12..12, f = filled path, s = lines)
  const IC = {
    slash: { f: 'M-11 5C-3 9 8 4 11 -10C5 0 -3 5 -11 5ZM-10 -3C-4 -1 3 -4 6 -11C1 -5 -5 -3 -10 -3Z' },
    sword: { f: 'M0 -12L2.4 -8.6V2.6H-2.4V-8.6ZM-6 3.4H6V6H-6ZM-1.5 6.6H1.5V9.6H-1.5ZM-2.2 9.8H2.2V12H-2.2Z', r: 45 },
    spear: { f: 'M0 -12L3.6 -4.6L1.2 -2.4V12H-1.2V-2.4L-3.6 -4.6ZM-4.4 -1.4H4.4V.6H-4.4Z', r: 45 },
    hammer: { f: 'M-9 -10H9V-2H-9ZM-1.6 -1.2H1.6V12H-1.6Z', r: 32 },
    arrow: { f: 'M0 -12L4.4 -4.4H1.2V6L4.6 9V11.6L0 8.8L-4.6 11.6V9L-1.2 6V-4.4H-4.4Z', r: 45 },
    bullet: { f: 'M-3.6 -2C-3.6 -8 0 -12 0 -12C0 -12 3.6 -8 3.6 -2V5.6H-3.6ZM-4.4 6.8H4.4V10.4H-4.4Z', r: 45 },
    shuriken: { f: 'M0 -12L3 -3L12 0L3 3L0 12L-3 3L-12 0L-3 -3ZM0 -1.9A1.9 1.9 0 1 0 .01 -1.9Z' },
    fang: { f: 'M-9.5 -10C-8.6 0 -5.6 7 -2 11.4C-2.4 4 -2 -3 -2.6 -10ZM9.5 -10C8.6 0 5.6 7 2 11.4C2.4 4 2 -3 2.6 -10Z' },
    fist: { f: 'M-8 -2.4C-8 -5 -5 -5.6 -4.4 -3.4V-6.6C-4.4 -9 -1 -9 -1 -6.6V-7.4C-1 -9.8 2.4 -9.8 2.4 -7.4V-6.2C2.4 -8.4 5.8 -8.4 5.8 -6V-2.6C8.6 -4 10 -1.6 8.4 .4L5 5.6V11H-5V6C-7.4 4 -8 1 -8 -2.4Z' },
    flame: { f: 'M.6 -12C2 -6.4 8.4 -3 7.8 4.2C7.2 9 3.6 12 0 12C-4.4 12 -7.8 9 -7.8 4.6C-7.8 1.2 -5.6 -1 -4.6 -4.6C-3.6 -2.2 -2.6 -1.2 -1.4 -1.2C-2.4 -5.4 -1.4 -9 .6 -12ZM.6 2.6C-2.4 5 -3.4 6.4 -2.8 8.4C-2 10.6 2.8 10.6 3.2 7.8C3.4 5.6 1.6 4.8 .6 2.6Z' },
    snow: { s: 'M0 -11V11M-9.5 -5.5L9.5 5.5M-9.5 5.5L9.5 -5.5M-3.2 -9.4L0 -6.2L3.2 -9.4M-3.2 9.4L0 6.2L3.2 9.4M-9.8 -1.9L-5.4 -3.1L-6.6 -7.5M9.8 1.9L5.4 3.1L6.6 7.5M-9.8 1.9L-5.4 3.1L-6.6 7.5M9.8 -1.9L5.4 -3.1L6.6 -7.5', w: 1.9 },
    wind: { s: 'M-11 -3.4H3.6C8.4 -3.4 8.4 -10.4 3.4 -10.4C1.2 -10.4 0 -9 .2 -7.4M-11 1.2H7.4C12 1.2 12 8 7.2 8C5.2 8 4.2 6.8 4.4 5.2M-11 5.8H-1C2.6 5.8 2.6 11 -1 11C-2.6 11 -3.4 10 -3.2 8.8', w: 2.2 },
    bolt: { f: 'M4 -12L-8 2H-1.6L-4 12L8 -3H1.4Z' },
    sun: { f: 'M0 -4.8A4.8 4.8 0 1 0 .01 -4.8Z', s: 'M0 -8V-11.4M0 8V11.4M-8 0H-11.4M8 0H11.4M5.7 -5.7L8.1 -8.1M-5.7 -5.7L-8.1 -8.1M5.7 5.7L8.1 8.1M-5.7 5.7L-8.1 8.1', w: 2.2 },
    moon: { f: 'M4 -11A11.2 11.2 0 1 0 11 5.4A9 9 0 0 1 4 -11Z' },
    ghost: { f: 'M0 -11C5.6 -11 8.6 -7 8.6 -1.4V10.4L5.4 7.6L2.8 11L0 7.8L-2.8 11L-5.4 7.6L-8.6 10.4V-1.4C-8.6 -7 -5.6 -11 0 -11ZM-3.4 -5A1.9 2.5 0 1 0 -3.39 -5ZM3.4 -5A1.9 2.5 0 1 0 3.41 -5Z' },
    drop: { f: 'M0 -12C4.4 -4.6 7.6 0 7.6 4.2A7.6 7.6 0 0 1 -7.6 4.2C-7.6 0 -4.4 -4.6 0 -12ZM-4.6 4C-4.6 7 -2.6 9 .2 9.2C-1.4 7.8 -2.6 6.4 -2.8 4Z' },
    shield: { f: 'M0 -12L10 -8.6C10 1.4 6.6 8 0 12C-6.6 8 -10 1.4 -10 -8.6ZM0 -8.6L-6.8 -6.2C-6.6 .4 -4.4 5.2 0 8.4Z' },
    eye: { f: 'M-12 0C-6 -8 6 -8 12 0C6 8 -6 8 -12 0ZM0 -4.6A4.6 4.6 0 1 0 .01 -4.6ZM0 -2A2 2 0 1 1 -.01 -2Z' },
    heart: { f: 'M0 10.6C-10 3.6 -12.4 -2 -10 -6.8C-7.8 -11 -2.2 -10.4 0 -5.6C2.2 -10.4 7.8 -11 10 -6.8C12.4 -2 10 3.6 0 10.6Z' },
    paw: { f: 'M0 .2C4.4 .2 7.6 4.2 6.6 7.6C5.6 11 2.2 9.4 0 9.4C-2.2 9.4 -5.6 11 -6.6 7.6C-7.6 4.2 -4.4 .2 0 .2ZM-8.8 -5.4A2.3 3.2 0 1 0 -8.79 -5.4ZM-3.2 -10.6A2.4 3.5 0 1 0 -3.19 -10.6ZM3.2 -10.6A2.4 3.5 0 1 0 3.21 -10.6ZM8.8 -5.4A2.3 3.2 0 1 0 8.81 -5.4Z' },
    puppet: { f: 'M0 -6.4A3.2 3.2 0 1 0 .01 -6.4ZM-3 .8H3L5.4 9.4H-5.4ZM-7.6 1.4L-3.6 1L-4.4 3.8L-8 4.2ZM7.6 1.4L3.6 1L4.4 3.8L8 4.2Z', s: 'M-9 -11.4H9M-7.6 -11.4V1.4M7.6 -11.4V1.4M0 -11.4V-6', w: 1.5 },
    thread: { s: 'M-10 10L10 -10M7.4 -7.4C1 -12.6 -9 -8 -6.4 -2.4C-4.2 2 4.4 -1 7.4 4.4C9.4 8.8 3 12 -2.4 8.6', w: 2 },
    note: { f: 'M-5 5.2A3.8 3 0 1 0 -4.99 5.2ZM6 3A3.8 3 0 1 0 6.01 3ZM-1.8 -9.6L9.8 -11.8V-7.6L-1.8 -5.4Z', s: 'M-2.1 7.4V-8.4M8.9 5V-10', w: 1.9 },
    lantern: { f: 'M-3.4 -9.4H3.4V-7H-3.4ZM-5 -6.2H5C9 -3 9 4 5 7.2H-5C-9 4 -9 -3 -5 -6.2ZM-3.6 8H3.6V10.4H-3.6ZM0 -3.4C2.4 -.6 3 .8 3 2.2A3 3 0 0 1 -3 2.2C-3 .8 -2.4 -.6 0 -3.4Z', s: 'M0 -12V-9', w: 1.8 },
    roar: { f: 'M-12 1.6C-7 2 -2.6 -1 -.6 -6.4L2.6 -5.2C1 2.6 -5 7.6 -11.6 6.6ZM.6 -9L5.6 -12L8.4 -2.6L3.4 -4.2Z', s: 'M10 2.4L12 4.4M6.6 3.4L7.2 7.4M2.6 4.6L.8 8.6', w: 2.2 },
    claw: { f: 'M-10.6 -10C-11 -1 -9 6 -4 11.4C-4.4 4 -5 -3 -7 -10.6ZM-2.8 -12C-2.6 -3 -.8 5.6 4.2 12C3.6 4 2.8 -4 .8 -12ZM5.4 -10.6C6 -3.6 7.4 2.4 11.4 7.4C11.6 1.6 11 -4.6 8.8 -10.2Z' },
    boot: { f: 'M-3.4 -11H4V.4C8 1 12 3.2 12 7.4V8.2H-3.4ZM-3.4 9.2H12V11.4H-3.4Z', s: 'M-6 -7.4H-10M-6 -1.6H-12M-6 4.2H-10', w: 1.9 },
    meteor: { f: 'M10.4 4.6A6 6 0 1 1 1.2 -1.4L-12 -12L1.8 -5.6L-3.6 -12L6.6 -2.4A6 6 0 0 1 10.4 4.6ZM4.4 1.2A3 3 0 0 0 1.4 4.2H3A1.6 1.6 0 0 1 4.4 2.6Z' },
    cross: { f: 'M0 -12L2.2 -3.4L9.4 -1.6L2.2 .4L0 12L-2.2 .4L-9.4 -1.6L-2.2 -3.4Z' },
    trap: { f: 'M-11.4 4H11.4V8H-11.4ZM-10.4 3L-8 -7L-5.6 3ZM-5 3L-2.6 -8.6L-.2 3ZM.4 3L2.8 -8.6L5.2 3ZM5.8 3L8.2 -7L10.6 3Z' },
    bomb: { f: 'M-1.6 -4.6A7.6 7.6 0 1 0 -1.59 -4.6ZM.4 -7.4L4.4 -4.4L2.8 -2.6L-1 -5.4ZM9 -12L9.8 -9L12 -8.2L9.8 -7.2L9 -4.6L8 -7.2L5.6 -8.2L8 -9Z' },
    orb: { f: 'M0 -5.6A5.6 5.6 0 1 0 .01 -5.6ZM-2.6 -1.8A2.4 2.4 0 0 1 0 -3.8V-2.4A1.4 1.4 0 0 0 -1.4 -1.4Z', s: 'M-11 5.6C-13 1 -3 -6.6 4.6 -8.6C10.6 -10 12.6 -7.4 11 -4.6M11 -5.6C13 -1 3 6.6 -4.6 8.6C-10.6 10 -12.6 7.4 -11 4.6', w: 1.6 },
    wing: { f: 'M-10 9C-12 -4.4 -3 -11 12 -11C9.4 -6.8 7.4 -5.4 5 -4.8C7 -4.4 7 -3.2 6.4 -2C3.6 .2 1.6 .4 .4 .6C2.4 1.4 2.4 2.6 1.4 3.8C-2 7 -7 5.4 -10 9Z' },
    scythe: { f: 'M-10 -5C-4 -13 8 -12 12 -2.6C6 -7.4 -1 -6.6 -5.4 -3.4Z', s: 'M-8.6 -6.6L4.4 11.6', w: 2.4 },
    hourglass: { f: 'M-7.4 -11.4H7.4V-9.2H-7.4ZM-6 -8.4H6C6 -3.6 1.4 -2 1.4 0C1.4 2 6 3.6 6 8.4H-6C-6 3.6 -1.4 2 -1.4 0C-1.4 -2 -6 -3.6 -6 -8.4ZM-7.4 9.2H7.4V11.4H-7.4Z' },
    leaf: { f: 'M-9 10C-12 -4 -1 -12 11 -11C12 1 4 11 -7 8.6L4 -3.6Z' },
    chain: { s: 'M-1.6 -3.4L1.2 -6.2C5.4 -10.4 11.6 -4.6 7.4 -.2L4 3.2C1.6 5.6 -1.8 4.8 -3 2.6M1.6 3.4L-1.2 6.2C-5.4 10.4 -11.6 4.6 -7.4 .2L-4 -3.2C-1.6 -5.6 1.8 -4.8 3 -2.6', w: 2.6 },
    mask: { f: 'M-11 -6C-6 -9 6 -9 11 -6C11.6 1.6 8 7.4 4.4 7.4C2 7.4 1.4 4 0 4C-1.4 4 -2 7.4 -4.4 7.4C-8 7.4 -11.6 1.6 -11 -6ZM-8 -2.6C-6.4 -4.6 -3.4 -4 -2.2 -1.4C-4 .2 -7 0 -8 -2.6ZM8 -2.6C6.4 -4.6 3.4 -4 2.2 -1.4C4 .2 7 0 8 -2.6Z' },
    crit: { f: 'M0 -3A3 3 0 1 0 .01 -3Z', s: 'M0 -7.4A7.4 7.4 0 1 0 .01 -7.4M0 -12V-7M0 7V12M-12 0H-7M7 0H12', w: 2 },
    speed: { s: 'M-9 -8L-1 0L-9 8M0 -8L8 0L0 8', w: 3.2 },
    area: { f: 'M0 -2.6A2.6 2.6 0 1 0 .01 -2.6Z', s: 'M0 -6.6A6.6 6.6 0 1 0 .01 -6.6M0 -10.8A10.8 10.8 0 1 0 .01 -10.8', w: 1.9 },
    burst: { f: 'M0 -12L2.8 -5.2L8.6 -8.6L6.2 -2.4L12 0L6.2 2.4L8.6 8.6L2.8 5.2L0 12L-2.8 5.2L-8.6 8.6L-6.2 2.4L-12 0L-6.2 -2.4L-8.6 -8.6L-2.8 -5.2Z' },
    lock: { f: 'M-7.6 -1.4H7.6V10.6H-7.6ZM0 2A2 2 0 1 0 .01 2ZM-1 5H1V8H-1Z', s: 'M-4.6 -1.6V-5C-4.6 -11 4.6 -11 4.6 -5V-1.6', w: 2.4 },
    plus: { s: 'M0 -8V8M-8 0H8', w: 3 },
    rock: { f: 'M-10.6 8.4L-8 -2.4L-2.6 -9.8L4.8 -10.6L10.8 -1.6L11.4 8.4ZM-5.6 -.6L-7 5.6L-3 5.2L-1.4 -5.6Z' },
    crack: { f: 'M0 -12L10 -8.6C10 1.4 6.6 8 0 12L2.4 4.6L-1.6 1L2.8 -4ZM-1.6 -11.4L.2 -4.4L-4.4 1.2L-.4 5L-2.2 10.6C-7.4 6.4 -10 .8 -10 -8.6Z' },
    clones: { f: 'M0 -9.6A3.7 3.7 0 1 0 .01 -9.6ZM-5 11C-5.4 3.6 -4 -.8 0 -.8C4 -.8 5.4 3.6 5 11ZM-8.4 -5.4A2.7 2.7 0 1 0 -8.39 -5.4ZM-12 9.6C-12.4 4 -11.6 .9 -8.4 .9C-7.4 .9 -6.8 1.2 -6.2 1.8C-7 4.4 -7.2 7 -7 9.6ZM8.4 -5.4A2.7 2.7 0 1 0 8.41 -5.4ZM12 9.6C12.4 4 11.6 .9 8.4 .9C7.4 .9 6.8 1.2 6.2 1.8C7 4.4 7.2 7 7 9.6Z' },
    blades: { f: 'M-11.4 -11.4L-7 -10.4L3.4 1.2L1.2 3.4L-10.4 -7ZM11.4 -11.4L7 -10.4L-3.4 1.2L-1.2 3.4L10.4 -7ZM4.6 .4L8 3.8L6.6 5.2L11 9.6L9.6 11L5.2 6.6L3.8 8L.4 4.6ZM-4.6 .4L-8 3.8L-6.6 5.2L-11 9.6L-9.6 11L-5.2 6.6L-3.8 8L-.4 4.6Z' },
    ghostbomb: { f: 'M-1 -4.4A7.8 7.8 0 1 0 -.99 -4.4ZM-4.4 2A1.6 2.1 0 1 0 -4.39 2ZM2.4 2A1.6 2.1 0 1 0 2.41 2ZM1.6 -7.6L5.4 -4.8L3.8 -2.8L0 -5.6ZM9.4 -12L10.2 -9.2L12.6 -8.4L10.2 -7.4L9.4 -4.8L8.4 -7.4L6 -8.4L8.4 -9.2Z' },
    cage: { f: 'M-10.6 8.4H10.6V11.4H-10.6ZM0 -3.4C3.4 -3.4 5.4 0 6 1C5.4 2 3.4 5 0 5C-3.4 5 -5.4 2 -6 1C-5.4 0 -3.4 -3.4 0 -3.4ZM0 -.9A1.8 1.8 0 1 1 -.01 -.9Z', s: 'M-8.8 8V-1C-8.8 -7 -5 -11 0 -11C5 -11 8.8 -7 8.8 -1V8M0 -11V-5.6M0 6.8V8M-4.6 -9.4V-4M4.6 -9.4V-4M-4.6 6V8M4.6 6V8', w: 1.8 },
    seal: { f: 'M-6.8 -12H6.8L7.2 11L3.6 12L-7 11.4ZM-1.1 -9.4V-7.2H-4.6V-5H-1.1V-1.6C-2.4 -.8 -3.6 -.4 -4.8 0V2.4C-3.4 2 -2.2 1.6 -1.1 1V9.4H1.1V1C2.2 1.6 3.4 2 4.8 2.4V0C3.6 -.4 2.4 -.8 1.1 -1.6V-5H4.6V-7.2H1.1V-9.4Z' },
    kick: { f: 'M-10.6 -10.4L-6 -11.6L-2.8 -4.4L4.4 -1.2L10.8 -6.4L12 -3L5.8 5L-5.6 .8Z', s: 'M-11 5.4C-6 10.4 3 11.4 9.6 7M-7.6 1.6C-10 1 -11.4 -.6 -11.6 -2.6', w: 2 },
    reaper: { f: 'M0 -11.6C-6.4 -11.6 -9.4 -7.4 -9.4 -2.6C-9.4 1.2 -7.4 3 -5.6 4.2V8.4H5.6V4.2C7.4 3 9.4 1.2 9.4 -2.6C9.4 -7.4 6.4 -11.6 0 -11.6ZM-6.6 -3.6C-4.6 -4.8 -2.6 -3.8 -1.6 -1.6C-3.4 .4 -6 .2 -6.6 -3.6ZM6.6 -3.6C4.6 -4.8 2.6 -3.8 1.6 -1.6C3.4 .4 6 .2 6.6 -3.6ZM0 .6L1.4 3H-1.4ZM-4.6 9.4H-2.4V12H-4.6ZM-1.1 9.4H1.1V12H-1.1ZM2.4 9.4H4.6V12H2.4Z' },
    cloud: { f: 'M-7 8.6C-13.4 8.6 -13.6 0 -7.4 -.4C-7.2 -7.6 2.2 -9.4 4.4 -3.2C12 -4.4 14 8.6 5.4 8.6Z' },
    bubble: { f: 'M0 -10.4A10.4 10.4 0 1 0 .01 -10.4ZM0 -8A8 8 0 1 1 -.01 -8ZM-5.6 -1.4A6 6 0 0 1 -1.2 -5.8L-.8 -4A4 4 0 0 0 -3.8 -1Z' },
    // the seven sins
    oni: { f: 'M-7.6 -5.6C-9.8 -8 -10 -10.6 -8.8 -12.4C-7.2 -9.8 -5 -8.8 -3 -8.2H3C5 -8.8 7.2 -9.8 8.8 -12.4C10 -10.6 9.8 -8 7.6 -5.6C9 2 5.6 8.6 0 12C-5.6 8.6 -9 2 -7.6 -5.6ZM-6 -2.8L-1.4 -.4L-5 1.4ZM6 -2.8L1.4 -.4L5 1.4ZM-4.4 5H4.4L2.4 8H1.4L.8 6.6H-.8L-1.4 8H-2.4Z' },
    jaws: { f: 'M-12 -8C-4 -11 4 -11 12 -8L9.6 -1L7 -5.6L4.4 .4L1.8 -5.6L-.4 .4L-3 -5.6L-5.4 .4L-7.8 -5.6L-9.8 -1ZM-10.4 4L-7.6 1.6L-5.6 6.4L-3 1.6L-.6 6.4L2 1.6L4.6 6.4L7 1.6L10.4 4C8 10 4 12 0 12C-4 12 -8 10 -10.4 4Z' },
    loveshot: { f: 'M0 9.6C-8.6 3.6 -10.8 -1.4 -8.6 -5.8C-6.6 -9.4 -2 -8.8 0 -4.8C2 -8.8 6.6 -9.4 8.6 -5.8C10.8 -1.4 8.6 3.6 0 9.6ZM-7 5.8L-5.4 7.4L7.4 -4.2L5.8 -5.8Z', s: 'M-7 7L-11.4 11M7 -5.6L10 -8.4M11.8 -10.2L7 -9.6M11.8 -10.2L11.2 -5.4', w: 1.8 },
    coin: { f: 'M0 -11.4A11.4 11.4 0 1 0 .01 -11.4ZM0 -7.6L2 -2.6L7.4 -2.2L3.2 1.2L4.6 6.4L0 3.6L-4.6 6.4L-3.2 1.2L-7.4 -2.2L-2 -2.6Z' },
    twoface: { f: 'M-.8 -11C-8 -11 -10 -7 -10 -2C-10 5.4 -5 10.4 -.8 11.6ZM-7.4 -3.4C-6 -5 -3.4 -4.6 -2.6 -2.4C-4.2 -1.2 -6.4 -1.4 -7.4 -3.4ZM-6 4C-4.6 6 -2.8 6.4 -1.6 6V7.8C-3.8 8 -5.6 6.6 -6 4Z', s: 'M1.6 -10.6C8 -10.6 9.6 -7 9.6 -2C9.6 5 5.4 9.6 1.6 11M3.4 -2.2C4.6 -4.4 6.6 -4.4 7.4 -3M2.4 7.4C4 5.4 5.4 5 6.6 5.4', w: 1.8 },
    hat: { f: 'M-12 3C-8.6 4.8 -7.4 4.6 -7 2C-6.6 -4.6 -6.4 -8.6 -3.6 -8.6C-1.8 -8.6 -1.4 -7 0 -7C1.4 -7 1.8 -8.6 3.6 -8.6C6.4 -8.6 6.6 -4.6 7 2C7.4 4.6 8.6 4.8 12 3C10 8.4 5 9 0 9C-5 9 -10 8.4 -12 3ZM-6.4 .6C-3 2 3 2 6.4 .6L6.7 2.8C3 4.2 -3 4.2 -6.7 2.8Z' },
    crown: { f: 'M-11 6L-12 -7L-5.6 -1L0 -10.6L5.6 -1L12 -7L11 6ZM-11 7.4H11V10.4H-11Z' },
  };
  const P2 = {};
  G.ICONS = IC;
  // game/icons (order 14) brings a drawn picture for every gem, rune and sign; the ones of this file stay as the fallback
  const AI = () => window.AldriaIcons;
  // draw one icon centred at (x, y); size is its full width
  G.icon = (c, name, x, y, size, col, lw) => {
    const A = AI(); if (A && A.glyph(c, name, x, y, size, col)) return;
    const d = IC[name]; if (!d) return;
    const p = P2[name] || (P2[name] = { f: d.f && new Path2D(d.f), s: d.s && new Path2D(d.s) });
    c.save(); c.translate(x, y); if (d.r) c.rotate(d.r * Math.PI / 180); c.scale(size / 24, size / 24);
    if (p.f) { c.fillStyle = col; c.fill(p.f, 'evenodd'); }
    if (p.s) { c.strokeStyle = col; c.lineWidth = (d.w || 2) + (lw || 0); c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(p.s); }
    c.restore();
  };
  G.iconSvg = (name, col) => { const d = IC[name]; return `<svg viewBox="-13 -13 26 26" aria-hidden="true"><g${d.r ? ` transform="rotate(${d.r})"` : ''}>${d.f ? `<path d="${d.f}" fill="${col || 'currentColor'}" fill-rule="evenodd"/>` : ''}${d.s ? `<path d="${d.s}" fill="none" stroke="${col || 'currentColor'}" stroke-width="${d.w || 2}" stroke-linecap="round" stroke-linejoin="round"/>` : ''}</g></svg>`; };

  // ------------------------------------------------------------------ the seven sins: glass colour and emblem
  G.SIN = {           // acc: the second glass colour of that part of the window
    'โทสะ': { col: '#e2302a', acc: '#ff9d2e', ic: 'oni' }, 'ราคะ': { col: '#ee4f92', acc: '#b06bff', ic: 'loveshot' }, 'โลภ': { col: '#f2ae1f', acc: '#e8702a', ic: 'coin' },
    'ริษยา': { col: '#1fa866', acc: '#b5d33a', ic: 'twoface' }, 'เกียจคร้าน': { col: '#2f8fe3', acc: '#46d3d6', ic: 'hat' }, 'ตะกละ': { col: '#f07420', acc: '#ffc93c', ic: 'jaws' },
    'หยิ่งผยอง': { col: '#7d4ff0', acc: '#e06ad0', ic: 'crown' },
  };

  // ------------------------------------------------------------------ gems
  const EL = { 'กายภาพ': '#e0364f', 'ไฟ': '#ff7426', 'น้ำ': '#2f9dff', 'ลม': '#2fd6a0', 'แสง': '#ffd23c', 'มืด': '#8a54ff', 'พิษ': '#8fdc3c', 'ดิน': '#c98645' };
  const ROLE = { aura: '#b9a6ff', buff: '#ff86b4', shield: '#7cb4ea', curse: '#c944cf', util: '#48c9c6', heal: '#86eba6', summon: '#e0a45a', move: '#8ad6ff', control: '#c2c9ea', trap: '#c98645' };
  G.gemCol = g => EL[g.element] || EL[(g.element || '').split('/')[0]] || ROLE[g.role] || '#e8dcc4';
  const CUT = { spam: 'hex', burst: 'oct', move: 'kite', aura: 'cab', buff: 'sept', shield: 'shield', curse: 'marq', dot: 'pear', trap: 'tri', util: 'dia', heal: 'heart', channel: 'bag', summon: 'star', control: 'sq' };
  G.gemCut = g => CUT[g.role] || 'hex';
  // the engraved picture, from the skill's name (first match wins)
  const GLYPH = [
    [/^แยกเงาร่าง/, 'clones'], [/^เงาประสาน/, 'blades'], [/^เงาระเบิด/, 'ghostbomb'], [/^พิฆาตเงา/, 'reaper'], [/^คุกมายา/, 'cage'], [/^ผนึกวิชา/, 'seal'], [/^เตะพายุหมุน/, 'kick'], [/^หมัดสะเทือนเกราะ/, 'crack'], [/^กระสุนวารี/, 'drop'], [/^กำแพงศิลา/, 'rock'],
    [/หุ่น|เชิดมอน/, 'puppet'], [/ด้าย|สายใย/, 'thread'], [/เพลงดาบ/, 'sword'], [/โน้ต|เพลง|บทสวด|บทสรร/, 'note'], [/กับดัก/, 'trap'],
    [/ตะเกียง|โคม|คบเพลิง|หิ่งห้อย|ดวงไฟ|กองไฟ/, 'lantern'], [/ชูริเคน|ดาวกระจาย|ดาวชิ่ง|คุไน/, 'shuriken'], [/ดาวตก|อุกกาบาต|ดาวยักษ์|ดารา/, 'meteor'],
    [/หมาป่า|ขย้ำ|เหยี่ยว|ไวเวิร์น|คลั่งป่า/, 'paw'], [/เขี้ยว/, 'fang'], [/มังกร/, 'claw'], [/เคียว|เกี่ยว/, 'scythe'], [/วิญญาณ|ภูต|อมตะ|ความตาย/, 'ghost'],
    [/จันทร์/, 'moon'], [/ธนู|ศร|สามดอก/, 'arrow'], [/ยิง|กระสุน|ลูกปราย|โม่|ปืน|สไนป์/, 'bullet'], [/หอก|แทง|ทะลวง/, 'spear'], [/ค้อน|ทุบ|ธรณี|ไททัน|สะท้าน/, 'hammer'],
    [/ปราณ|ลูกแก้ว/, 'orb'], [/หมัด|ฝ่ามือ|มือประทาน|มือแห่ง/, 'fist'], [/สายฟ้า|อสนี/, 'bolt'], [/โล่|เกราะ|กายเหล็ก|คุ้ม/, 'shield'], [/น้ำแข็ง|หิมะ|เยือก|ผลึก|ความร้อน/, 'snow'],
    [/ปีก/, 'wing'], [/สาป|ตรา|มรณะ|ล่าเป้า|เล็ง|ทิพย์|สมาธิ|จิตนิ่ง|จุดตาย/, 'eye'], [/โซ่|แส้|รัด/, 'chain'], [/เพลิง|ไฟ|เดือด/, 'flame'], [/พิษ|โลหิต|เลือด/, 'drop'],
    [/พายุ|ลม|วายุ|หมุน|วังวน/, 'wind'], [/ใบไม้|เถา/, 'leaf'], [/แสง|ศักดิ์สิทธิ์|พร|ศรัทธา|รุ่งอรุณ|สวรรค์|ปาฏิ|ชุบ|มานา/, 'cross'], [/คำราม|ตะโกน|หอน|ท้า|บ้าคลั่ง/, 'roar'],
    [/เงา|ซ่อน|อำพราง|นินจา|หลอกล่อ|สลับร่าง|ขโมย/, 'mask'], [/ก้าว|กระโดด|ถีบ|เท้า|ความเร็ว/, 'boot'], [/ระเบิด/, 'bomb'], [/ธาตุ|เวท|พลัง|ประกาย/, 'orb'], [/เร่ง/, 'speed'],
    [/ฟัน|ผ่า|ประหาร|กากบาท|สวนกลับ/, 'slash'], [/ดาบ|คม|ใบมีด|อาวุธ/, 'sword'],
  ];
  const ROLE_GLYPH = { spam: 'slash', burst: 'burst', move: 'boot', aura: 'sun', buff: 'sun', shield: 'shield', curse: 'eye', dot: 'hourglass', trap: 'trap', util: 'orb', heal: 'heart', channel: 'wind', summon: 'paw', control: 'chain' };
  G.gemGlyph = g => { if (g._gl) return g._gl; const m = GLYPH.find(([re]) => re.test(g.name)); return (g._gl = m ? m[1] : ROLE_GLYPH[g.role] || 'burst'); };

  const ring = (n, r, a0, sx, sy) => Array.from({ length: n }, (_, i) => { const a = (a0 || -Math.PI / 2) + i * TAU / n; return [Math.cos(a) * r * (sx || 1), Math.sin(a) * r * (sy || 1)]; });
  const OUT = {
    hex: ring(6, 1.02), sept: ring(7, 1), cab: ring(28, 0.97), star: ring(10, 1),
    oct: [[-0.42, -1], [0.42, -1], [0.82, -0.58], [0.82, 0.58], [0.42, 1], [-0.42, 1], [-0.82, 0.58], [-0.82, -0.58]],
    bag: [[-0.34, -1.02], [0.34, -1.02], [0.62, -0.72], [0.62, 0.72], [0.34, 1.02], [-0.34, 1.02], [-0.62, 0.72], [-0.62, -0.72]],
    sq: [[-0.52, -0.9], [0.52, -0.9], [0.9, -0.52], [0.9, 0.52], [0.52, 0.9], [-0.52, 0.9], [-0.9, 0.52], [-0.9, -0.52]],
    dia: [[0, -1.08], [0.52, -0.56], [1.0, 0], [0.52, 0.56], [0, 1.08], [-0.52, 0.56], [-1.0, 0], [-0.52, -0.56]],
    kite: [[0, -1.1], [0.62, -0.5], [0.72, 0.02], [0, 1.1], [-0.72, 0.02], [-0.62, -0.5]],
    shield: [[-0.8, -0.78], [0, -1], [0.8, -0.78], [0.86, 0], [0.5, 0.66], [0, 1.04], [-0.5, 0.66], [-0.86, 0]],
    tri: [[0, -1.05], [0.5, -0.38], [0.92, 0.48], [0.56, 0.78], [0, 0.86], [-0.56, 0.78], [-0.92, 0.48], [-0.5, -0.38]],
    pear: [[0, -1.12], [0.4, -0.52], [0.72, 0], [0.8, 0.42], [0.54, 0.84], [0, 1.02], [-0.54, 0.84], [-0.8, 0.42], [-0.72, 0], [-0.4, -0.52]],
    marq: [[0, -1.14], [0.42, -0.66], [0.64, 0], [0.42, 0.66], [0, 1.14], [-0.42, 0.66], [-0.64, 0], [-0.42, -0.66]],
    heart: [[0, -0.56], [0.36, -0.9], [0.8, -0.8], [0.98, -0.3], [0.64, 0.38], [0, 1.02], [-0.64, 0.38], [-0.98, -0.3], [-0.8, -0.8], [-0.36, -0.9]],
  };
  const TABLE = { cab: 0, kite: 0.5, marq: 0.52, pear: 0.56, tri: 0.5, dia: 0.52, heart: 0.56 };
  const ramp = (cols, t) => { t = G.clamp(t, 0, 0.9999) * (cols.length - 1); const i = Math.floor(t); return mix(cols[i], cols[i + 1], t - i); };

  // one cut gem at (0, 0) with radius r; light comes from the top left
  G.drawGem = (c, r, o) => {
    const col = o.col, rng = G.makeRng((o.seed || 1) * 7919 + 13), out = OUT[o.cut] || OUT.hex, n = out.length;
    const deep = mix(mix(col, '#160a24', 0.72), col, 0.12), dark = mix(col, '#1a0d2a', 0.45), light = mix(col, '#ffffff', 0.45), hi = mix(col, '#ffffff', 0.86);
    const R = [deep, dark, col, light, hi];
    const poly = pts => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };
    c.save(); c.scale(r, r); c.lineJoin = 'round';
    if (o.cut === 'cab') {                                       // a polished dome with a star of light
      const g = c.createRadialGradient(-0.32, -0.42, 0.05, 0, 0, 1.02); g.addColorStop(0, hi); g.addColorStop(0.28, light); g.addColorStop(0.62, col); g.addColorStop(1, dark);
      poly(out); c.fillStyle = g; c.fill(); c.save(); poly(out); c.clip();
      const b = c.createRadialGradient(0.3, 0.62, 0.02, 0.3, 0.62, 0.7); b.addColorStop(0, rgba(light, 0.85)); b.addColorStop(1, rgba(light, 0)); c.fillStyle = b; c.fillRect(-1, -1, 2, 2);
      c.fillStyle = rgba('#ffffff', 0.16); for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * Math.PI / 6 + 0.2); c.beginPath(); c.moveTo(0, -1); c.lineTo(0.05, 0); c.lineTo(0, 1); c.lineTo(-0.05, 0); c.fill(); c.restore(); }
      c.restore();
    } else {
      const tk = TABLE[o.cut] || 0.56, T = out.map(p => [p[0] * tk, p[1] * tk]);
      const M = out.map((p, i) => { const q = out[(i + 1) % n]; return [(p[0] + q[0]) * 0.5 * 0.8, (p[1] + q[1]) * 0.5 * 0.8]; });
      const facet = (pts, tilt) => {
        let x = 0, y = 0; for (const p of pts) { x += p[0]; y += p[1]; } x /= pts.length; y /= pts.length; const l = Math.hypot(x, y) || 1;
        const nx = x / l * tilt, ny = y / l * tilt, nz = Math.sqrt(1 - tilt * tilt);
        const d = nx * -0.5 + ny * -0.68 + nz * 0.54, back = Math.max(0, nx * 0.5 + ny * 0.68) * 0.62;     // light through the stone leaves on the far side
        const v = 0.08 + Math.max(0, d) * 0.92 + back * 0.95 + (rng() - 0.5) * 0.34;
        poly(pts); const cc = ramp(R, v); c.fillStyle = cc; c.fill(); c.strokeStyle = cc; c.lineWidth = 0.012; c.stroke();
      };
      out.forEach((p, i) => {
        const j = (i + 1) % n, h = (i + n - 1) % n;
        facet([p, out[j], M[i]], 0.86); facet([p, M[i], T[i], M[h]], 0.62); facet([T[i], T[j], M[i]], 0.38);
      });
      poly(T); const g = c.createLinearGradient(-tk * 0.8, -tk, tk * 0.8, tk); g.addColorStop(0, light); g.addColorStop(0.34, col); g.addColorStop(0.66, mix(col, dark, 0.35)); g.addColorStop(1, light); c.fillStyle = g; c.fill();
      c.save(); poly(T); c.clip(); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(-1, -1); c.lineTo(0.25, -1); c.lineTo(-0.75, 0.75); c.lineTo(-1, 0.75); c.fill(); c.restore();
      c.strokeStyle = rgba(hi, 0.5); c.lineWidth = 0.022; poly(T); c.stroke();
      out.forEach((p, i) => { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(M[i][0], M[i][1]); c.moveTo(out[(i + 1) % n][0], out[(i + 1) % n][1]); c.lineTo(M[i][0], M[i][1]); c.strokeStyle = rgba(hi, 0.18); c.lineWidth = 0.016; c.stroke(); });
    }
    if (o.glyph) {
      const s = (o.cut === 'bag' || o.cut === 'marq' || o.cut === 'kite' ? 0.86 : o.cut === 'cab' ? 1.02 : 0.98), y = o.cut === 'pear' || o.cut === 'tri' ? 0.12 : o.cut === 'heart' ? -0.06 : 0;
      G.icon(c, o.glyph, 0.035, y + 0.05, s, rgba(mix(col, '#0c0414', 0.86), 0.92), 2.4);
      G.icon(c, o.glyph, 0, y, s, mix(col, '#fffdf2', 0.88));
    }
    poly(out); c.strokeStyle = mix(col, '#0d0616', 0.88); c.lineWidth = 0.075; c.stroke();
    // highlights
    const a = out.reduce((m, p) => (p[0] + p[1] * 1.3 < m[0] + m[1] * 1.3 ? p : m), out[0]);
    c.translate(a[0] * 0.78, a[1] * 0.8); c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? 0.035 : 0.17, w = i * Math.PI / 4; c.lineTo(Math.cos(w) * q, Math.sin(w) * q); } c.closePath(); c.fill();
    c.restore();
  };
  const CV = new Map();
  const cached = (key, size, draw) => {
    let c = CV.get(key); if (c) return c;
    c = document.createElement('canvas'); c.width = c.height = Math.round(size); const x = c.getContext('2d'); x.translate(c.width / 2, c.height / 2); draw(x, c.width / 2);
    if (CV.size > 900) CV.clear();
    CV.set(key, c); return c;
  };
  // a gem picture as a canvas, px wide (device pixels)
  G.gemCanvas = (g, px) => (AI() && AI().canvas('gem:' + g.name, px)) || cached('g' + g.id + '|' + Math.round(px), px, (x, h) => G.drawGem(x, h * 0.84, { col: G.gemCol(g), cut: G.gemCut(g), glyph: G.gemGlyph(g), seed: parseInt(g.id.slice(1), 10) }));

  // ------------------------------------------------------------------ runes: a different carved sign for each of the 112
  G.RKIND = { 'เคลียร์ฝูง': '#4fd98a', 'ดาเมจ': '#ff6250', 'บอส': '#ffcb3d', 'อรรถประโยชน์': '#5bb4ff', 'ทั้งบิ้ว': '#c687ff' };
  G.runeCol = r => G.RKIND[r.kind] || '#ffffff';
  const RA = ['M0 -2L6 -7.4', 'M0 -7L6 -1.6', 'M0 -7L6 -3L0 1', 'M0 -2.6L6 -7.4M0 3L6 -1.8', 'M0 -7.4L6 -2.6M0 -1.8L6 3', 'M0 -7.4L5 -4L0 -.4L5 3.4'];
  const RB = ['', 'M0 1.4L-6 -3.6', 'M0 -1L-6 4.4', 'M0 7L-6 3.4L0 -.4', 'M-5 -3.4L5 3.8'];
  const RC = ['', 'M-5 8L0 4.4L5 8', 'M-4.4 -8H4.4', 'M-4 5.4H4'];
  G.drawRune = (c, r, ru, lit) => {
    const id = parseInt(ru.id.slice(1), 10) - 1, col = G.runeCol(ru), rng = G.makeRng(id * 131 + 5);
    const pts = Array.from({ length: 11 }, (_, i) => { const a = i / 11 * TAU + 0.2, q = 0.9 + rng() * 0.12; return [Math.cos(a) * q * 0.94, Math.sin(a) * q]; });
    const blob = () => { c.beginPath(); pts.forEach((p, i) => { const q = pts[(i + 1) % 11], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (!i) { const z = pts[10]; c.moveTo((z[0] + p[0]) / 2, (z[1] + p[1]) / 2); } c.quadraticCurveTo(p[0], p[1], m[0], m[1]); }); c.closePath(); };
    c.save(); c.scale(r, r);
    const g = c.createRadialGradient(-0.35, -0.45, 0.05, 0, 0, 1.05), s0 = mix('#8d8198', col, 0.16), s1 = mix('#4a3f58', col, 0.12), s2 = '#231a30';
    g.addColorStop(0, s0); g.addColorStop(0.55, s1); g.addColorStop(1, s2); blob(); c.fillStyle = g; c.fill();
    c.save(); blob(); c.clip(); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.16)'; c.beginPath(); c.arc((rng() - 0.5) * 1.8, (rng() - 0.5) * 1.8, 0.05 + rng() * 0.12, 0, TAU); c.fill(); } c.restore();
    c.scale(1 / 11.6, 1 / 11.6);
    const p = new Path2D('M0 -8V8' + RA[id % 6] + RB[Math.floor(id / 6) % 5] + RC[Math.floor(id / 30) % 4]);
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.save(); c.translate(0.5, 0.7); c.strokeStyle = 'rgba(8,3,14,.85)'; c.lineWidth = 3.6; c.stroke(p); c.restore();
    c.strokeStyle = rgba(col, 0.35); c.lineWidth = 4.6; c.stroke(p);
    c.strokeStyle = mix(col, '#ffffff', 0.42); c.lineWidth = 1.9; c.stroke(p);
    c.restore(); c.save(); c.scale(r, r); blob(); c.strokeStyle = '#120a1c'; c.lineWidth = 0.09; c.stroke(); c.restore();
  };
  G.runeCanvas = (ru, px) => (AI() && AI().canvas('rune:' + ru.name, px)) || cached('r' + ru.id + '|' + Math.round(px), px, (x, h) => G.drawRune(x, h * 0.92, ru));

  // an <img>-like element for HTML: css px wide, drawn at the screen's density
  const DPR = () => Math.min(3, window.devicePixelRatio || 1);
  G.artEl = (src, css, cls) => { const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0); c.style.width = c.style.height = css + 'px'; c.className = cls || 'art'; c.setAttribute('aria-hidden', 'true'); return c; };
  G.gemEl = (g, css) => (AI() && AI().el('gem:' + g.name, css)) || G.artEl(G.gemCanvas(g, css * DPR()), css);
  G.runeEl = (r, css) => (AI() && AI().el('rune:' + r.name, css)) || G.artEl(G.runeCanvas(r, css * DPR()), css);
  G.iconEl = (name, col, cls) => { const A = AI(), c = A && A.glyphEl(name, col, 34); return c ? G.el('span', { class: 'ico ' + (cls || '') }, c) : G.el('span', { class: 'ico ' + (cls || ''), html: G.iconSvg(name, col) }); };

  // ------------------------------------------------------------------ which icon and colour a tree node gets from its bonuses
  const NODE_IC = [
    [/ธาตุไฟ/, 'flame', '#ff7a2c'], [/ธาตุน้ำ/, 'snow', '#58b7ff'], [/ธาตุพิษ/, 'drop', '#9be04a'], [/ธาตุแสง/, 'sun', '#ffe07a'], [/ธาตุลม/, 'wind', '#4be0ae'], [/ธาตุมืด/, 'moon', '#b592ff'], [/ธาตุดิน/, 'hammer', '#dba765'],
    [/คุณและมินเนียน|รวมมินเนียน/, 'burst', '#ffe2b0'], [/มินเนียน/, 'paw', '#e8b06a'], [/เส้น|ด้าย/, 'thread', '#f2c6ff'], [/ดูดเลือด/, 'drop', '#ff5468'], [/คริ/, 'crit', '#ffd34a'], [/ปืน/, 'bullet', '#ffc46a'], [/ลูกยิง|ธนู/, 'arrow', '#ffcf8a'],
    [/ร่าย(?!.*โจมตี)|เวท/, 'orb', '#a99bff'], [/ความเร็ว/, 'speed', '#fff0b8'], [/SP/, 'drop', '#6ab4ff'], [/HP|ฟื้น/, 'heart', '#ff6f7d'], [/DEF|MDEF|รับ|โล่|เกราะ/, 'shield', '#a9c4e6'],
    [/กดค้าง/, 'wind', '#bfe3ff'], [/บัฟ|ออร่า/, 'roar', '#ffb3d1'], [/คูลดาวน์/, 'hourglass', '#9fd4ff'], [/ต่อเนื่อง/, 'hourglass', '#e79bff'], [/พื้นที่/, 'area', '#9fe6ff'], [/เคียว/, 'scythe', '#d6b8ff'], [/ประชิด|ดาบ/, 'sword', '#ffd9c0'], [/โจมตี|ดาเมจ/, 'burst', '#ffe2b0'],
  ];
  // the first keystone of a sin wears the sin's emblem, the ones added later (and a few notables) their own sign
  const KEY_IC = { 'โกรธจนเห็นแดง': 'roar', 'สายตาเดียวทั้งสนาม': 'eye', 'โชคเข้าข้างคนกล้า': 'coin', 'ไม่ยอมน้อยหน้า': 'twoface', 'งีบเดียวก็พอ': 'moon', 'กินจนล้น': 'jaws', 'มงกุฎไม่เคยก้ม': 'crown', 'กับดักทำงานแทน': 'trap', 'เสียงกล่อมกลางทุ่ง': 'note', 'คำสัตย์ก่อนชักดาบ': 'sword', 'โล่นำหน้าดาบ': 'shield', 'กำปั้นธรณี': 'fist', 'ผ่าเกราะผ่ากระดูก': 'slash', 'น้ำหนักของดาบ': 'sword',
    'หนึ่งดาบผ่าภูเขา': 'slash', 'รักแรกพบ': 'heart', 'เดิมพันหมดหน้าตัก': 'crit', 'ไร้ตัวตน': 'mask', 'ให้คนอื่นทำแทน': 'puppet', 'พุงนำหน้า': 'area', 'ไม่พึ่งใคร': 'fist',
    'กุหลาบเปื้อนเลือด': 'drop', 'นัดเดียวจบ': 'bullet', 'แผลไม่มีวันหาย': 'fang', 'ทำน้อยได้มาก': 'moon', 'เตาไฟไม่ต้องเฝ้า': 'flame', 'คัมภีร์ต้องห้าม': 'eye', 'อัศวินไม่ถอย': 'shield' };
  G.nodeIcon = n => {
    if (n._ic) return n._ic;
    if (n.kind === 'start' || n.kind === 'keystone') return (n._ic = [KEY_IC[n.name] || G.SIN[n.sector].ic, '#fff4dc']);
    const byName = NODE_IC.find(([re]) => re.test(n.name)), byText = NODE_IC.find(([re]) => re.test(n.text || ''));
    const m = (n.kind === 'small' ? byText : byName || byText) || [0, 'burst', '#ffe2b0'];
    return (n._ic = [KEY_IC[n.name] || m[1], m[2]]);
  };
})();
