import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function extractAndRunScriptSlice(html) {
  const startMarker = '// --- Default Typography & Layout Constants ---';
  const endMarker = '// --- DOM Elements Cache ---';
  const startIdx = html.indexOf(startMarker);
  const endIdx = html.indexOf(endMarker);
  assert.ok(startIdx !== -1, 'Could not find start of constants/presets block in a4.html');
  assert.ok(endIdx !== -1 && endIdx > startIdx, 'Could not find end marker before DOM cache');

  const snippet = html.slice(startIdx, endIdx);
  const context = { Date, JSON, Math };
  vm.createContext(context);
  vm.runInContext(
    `${snippet}\nthis.__EXPORTED__ = { PRESETS, analyzeMood, DEFAULT_TYPO };`,
    context
  );
  return context.__EXPORTED__;
}

function runTests() {
  const a4Html = fs.readFileSync('a4.html', 'utf8');

  // 1. UI button & Vault category options present
  assert.ok(/data-preset="guestSeat"/.test(a4Html), 'Quick preset button for guestSeat should exist');
  assert.ok(/id="select-save-category"[\s\S]*?<option value="좌석안내">/.test(a4Html), 'Save category select should include 좌석안내');
  assert.ok(/id="select-vault-filter"[\s\S]*?<option value="좌석안내">/.test(a4Html), 'Vault filter select should include 좌석안내');

  // 2. PRESETS.guestSeat contract
  const { PRESETS, analyzeMood } = extractAndRunScriptSlice(a4Html);
  const seat = PRESETS.guestSeat;
  assert.ok(seat, 'PRESETS.guestSeat must be defined');
  assert.equal(seat.category, '좌석안내');
  assert.equal(seat.orientation, 'landscape');
  assert.equal(seat.theme, 'formal');
  assert.equal(seat.surfaceStyle, 'classic');
  assert.equal(seat.frame, 'solid-bold');
  assert.equal(seat.font, 'font-pretendard');
  assert.equal(seat.align, 'text-center');
  assert.equal(seat.showIcon, false);
  assert.equal(seat.showInfoCard, false);
  assert.deepEqual(Array.from(seat.bullets), []);
  assert.equal(seat.badgeSize, 20);
  assert.equal(seat.titleSize, 82);
  assert.equal(seat.titleLineHeight, 1.18);
  assert.equal(seat.subtitleSize, 21);
  assert.equal(seat.badge, 'RESERVED SEAT · 타기관 참석자 전용');
  assert.equal(seat.title, '참석자(타기관)\n지정 좌석');
  assert.ok(Array.isArray(seat.infoRows) && seat.infoRows.length === 3, 'Pre-filled infoRows should be available when toggled on');

  // 3. Mood detection respects seat keywords without regressing council/training
  const seatMood = analyzeMood(seat.title, seat.subtitle);
  assert.equal(seatMood.theme, 'formal');
  assert.equal(seatMood.frame, 'solid-bold');
  assert.match(seatMood.tag, /좌석|지정석/);

  const councilMood = analyzeMood(
    PRESETS.council.title,
    `${PRESETS.council.subtitle} ${PRESETS.council.bullets.join(' ')}`
  );
  assert.match(councilMood.tag, /협의회/);
  assert.equal(councilMood.frame, 'double-line');

  const trainingMood = analyzeMood(
    PRESETS.training.title,
    `${PRESETS.training.subtitle} ${PRESETS.training.bullets.join(' ')}`
  );
  assert.match(trainingMood.tag, /연수/);

  // 4. Synced public files match a4.html
  const publicIndex = fs.readFileSync('public/index.html', 'utf8');
  const publicA4 = fs.readFileSync('public/a4.html', 'utf8');
  assert.equal(publicIndex, a4Html, 'public/index.html must match a4.html');
  assert.equal(publicA4, a4Html, 'public/a4.html must match a4.html');

  console.log('ALL GUEST SEAT PRESET TESTS PASSED (4/4)');
}

runTests();
