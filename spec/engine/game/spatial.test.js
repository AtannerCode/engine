const {describe, it} = require('node:test'),
    assert = require('node:assert/strict'),
    game = require('../../../src/game/game');

function init(globals, time, roomObjects, flags = []) {
    const data = {
        time, user: {_id: '1'}, accessibleRooms: '[]',
        rooms: {W1N1: {}}, staticTerrainData: {W1N1: new Uint8Array(2500)},
        roomObjects, flags
    };
    game.init(globals, {}, data, {list: {}}, {}, console, [], 500, () => 0);
    return globals.Game.rooms.W1N1;
}

describe('Room spatial lookups', () => {
    it('preserves stacked structures in point and area results without exposing the index', () => {
        const room = init({}, 1, {
            road: {_id: 'road', type: 'road', room: 'W1N1', x: 3, y: 9},
            wall: {_id: 'wall', type: 'rampart', user: '1', room: 'W1N1', x: 3, y: 9}
        });
        const stack = room.lookForAt('structure', 3, 9);
        assert.deepEqual(stack.map(s => s.id), ['road', 'wall']);
        stack.pop();
        assert.deepEqual(room.lookForAt('structure', 9, 3), []);
        const area = room.lookForAtArea('structure', 9, 3, 9, 3, true);
        assert.deepEqual(area.map(s => [s.x, s.y, s.structure.id]), [[3, 9, 'road'], [3, 9, 'wall']]);
    });

    it('keeps flags separate from structures and drops old stacks on the next tick', () => {
        const globals = {};
        const room = init(globals, 1, {
            road: {_id: 'road', type: 'road', room: 'W1N1', x: 49, y: 49}
        }, [{room: 'W1N1', data: 'first~1~1~49~49|second~2~2~49~49'}]);
        assert.deepEqual(room.lookForAt('flag', 49, 49).map(f => f.name), ['first', 'second']);
        assert.deepEqual(room.lookForAt('structure', 49, 49).map(s => s.id), ['road']);
        const next = init(globals, 2, {});
        assert.deepEqual(next.lookForAt('flag', 49, 49), []);
        assert.deepEqual(next.lookForAt('structure', 49, 49), []);
    });
});
