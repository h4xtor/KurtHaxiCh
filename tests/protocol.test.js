import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseChatInput, clampPosition } from '../shared/protocol.js';
test('plain chat', () => assert.deepEqual(parseChatInput(' hej '), { type: 'chat', text: 'hej' }));
test('whisper', () => assert.deepEqual(parseChatInput('/h Haxi hej'), { type: 'whisper', to: 'Haxi', text: 'hej' }));
test('empty', () => assert.equal(parseChatInput('  '), null));
test('clamp', () => assert.deepEqual(clampPosition({ x: 99, z: -99 }), { x: 9, z: -9 }));
