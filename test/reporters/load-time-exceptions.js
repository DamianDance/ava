import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

import test from '@ava/test';

import {cleanOutput, fixture} from '../helpers/exec.js';
import {withTemporaryFixture} from '../helpers/with-temporary-fixture.js';

const basicFixture = fileURLToPath(new URL('../watch-mode/fixtures/basic', import.meta.url));

test('reports when a file fails before declaring tests', async t => {
	await withTemporaryFixture(basicFixture, async cwd => {
		await fs.rm(path.join(cwd, 'source.js'));

		const result = await t.throwsAsync(fixture(['source.test.js'], {cwd}));
		t.is(result.stats.uncaughtExceptions.length, 1);
		t.regex(cleanOutput(result.stdout), /Uncaught exception while loading source\.test\.js/);
		t.regex(cleanOutput(result.stdout), /The exception was thrown before declaring any tests\./);
	});
});
