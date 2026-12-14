"use strict";
const $ = (id) => document.getElementById(id),
  T = THREE,
  pi = Math.PI,
  { sin, cos, abs, min, max, sqrt } = Math,
  clamp = (x, a = 0, b = 1) => max(a, min(x, b)),
  rand = () => Math.random() - 0.5;
