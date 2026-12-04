'use strict';
// Run all editor tests in separate Node processes so async tests finish before
// the next one starts.
const {execFileSync} = require('child_process');
const path = require('path');
const files = ['test_amf.js', 'test_core.js', 'test_editor.js'];
for (const file of files) {
  execFileSync(process.execPath, [path.join(__dirname, file)], {stdio: 'inherit'});
}
console.log('all tests passed');
