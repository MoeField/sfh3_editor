'use strict';
// Minimal DOM mock for exercising web/app.js in Node.  It intentionally does
// not parse innerHTML: tests call the editor's public test API and check state.
const path = require('path');
const fs = require('fs');

class ClassList {
  constructor() { this.set = new Set(); }
  add(name) { this.set.add(name); }
  remove(name) { this.set.delete(name); }
  toggle(name, force) {
    if (force === undefined) force = !this.set.has(name);
    if (force) this.set.add(name); else this.set.delete(name);
    return force;
  }
  contains(name) { return this.set.has(name); }
}

class Element {
  constructor(id) {
    this.id = id;
    this.listeners = Object.create(null);
    this.innerHTML = '';
    this.textContent = '';
    this.value = '';
    this.checked = false;
    this.disabled = false;
    this.hidden = false;
    this.dataset = {};
    this.classList = new ClassList();
    this.children = [];
    this.files = [];
    this.attributes = {};
  }
  addEventListener(type, fn) {
    if (!this.listeners[type]) this.listeners[type] = [];
    this.listeners[type].push(fn);
  }
  removeEventListener() {}
  dispatch(type, event) {
    event = event || {};
    event.target = event.target || this;
    (this.listeners[type] || []).forEach((fn) => fn(event));
  }
  click() { this.dispatch('click', {target: this}); }
  querySelectorAll() { return []; }
  querySelector(selector) { return new Element(selector); }
  appendChild(child) { this.children.push(child); return child; }
  remove() {}
  closest() { return null; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name]; }
  hasAttribute(name) { return Object.prototype.hasOwnProperty.call(this.attributes, name); }
}

const elements = new Map();
const document = {
  body: new Element('body'),
  getElementById(id) {
    if (!elements.has(id)) elements.set(id, new Element(id));
    return elements.get(id);
  },
  createElement(tag) { return new Element(tag); },
  addEventListener() {}
};

global.window = global;
global.document = document;
global.addEventListener = () => {};
global.confirm = () => true;
global.URL.createObjectURL = () => 'blob:mock';
global.URL.revokeObjectURL = () => {};
global.__SFH3_TEST__ = true;

const root = path.resolve(__dirname, '..');
global.window.AmfSol = require(path.join(root, 'web/amf.js'));
require(path.join(root, 'web/data.js'));
global.window.SFH3Core = require(path.join(root, 'web/core.js'));
global.window.SFH3Avatar = require(path.join(root, 'web/avatar.js'));
require(path.join(root, 'web/guns.js'));
require(path.join(root, 'web/hero-canvas.js'));
require(path.join(root, 'web/app.js'));

function fileFrom(bytes, name) {
  const copy = new Uint8Array(bytes);
  return {
    name: name || 'SFH3_SO_RFJJj3545jhH.sol',
    arrayBuffer: async () => copy.buffer.slice(copy.byteOffset, copy.byteOffset + copy.byteLength)
  };
}

module.exports = {document, elements, Element, fileFrom, root, fs};
