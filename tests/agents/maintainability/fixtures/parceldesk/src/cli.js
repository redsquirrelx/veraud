#!/usr/bin/env node
'use strict';

const { buildDesk } = require('./bootstrap');

const desk = buildDesk();
console.log(`ParcelDesk ready: ${Object.keys(desk).join(', ')}`);
