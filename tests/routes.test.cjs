const assert = require('node:assert/strict');
const test = require('node:test');
const { Sayod111 } = require('../dist/nodes/Sayod111/Sayod111.node');
const { Sayod111Api } = require('../dist/credentials/Sayod111Api.credentials');

const description = new Sayod111().description;
const operations = description.properties.find(p => p.name === 'operation').options;
const byName = Object.fromEntries(operations.map(op => [op.value, op]));
function prepare(operation, parameters, request) {
  const ctx = { getNodeParameter: key => ({ operation, auditMode: 'shopify', vertical: 'ecom_radar', ...parameters })[key], getNode: () => ({ name: 'Test' }) };
  return byName[operation].routing.send.preSend[0].call(ctx, request);
}

test('all six existing operation identifiers are reachable in both versions', () => {
  const grouped = description.properties.filter(p => p.name === 'operation' && p.displayOptions.show.resource);
  assert.equal(operations.length, 6);
  assert.deepEqual(grouped.flatMap(p => p.options.map(o => o.value)).sort(), Object.keys(byName).sort());
  assert.equal(description.credentials[0].required, false);
  assert.equal(new Sayod111Api().test.request.url, '/v1/me');
  assert.equal(byName.freshness.routing.request.url, '/v1/freshness');
});

test('domain lookup remains cached and validates the hostname', async () => {
  const result = await prepare('liveAudit', { domain: ' EXAMPLE.COM ' }, { body: { mode: 'shopify' } });
  assert.deepEqual(result.body, { domain: 'example.com', mode: 'shopify', cached_only: true });
  await assert.rejects(prepare('liveAudit', { domain: 'https://example.com/path' }, {}));
});

test('accepts bounded counts, rejects invalid expressions and empty searches', async () => {
  for (const operation of ['getRadar', 'riaSearch', 'formDSearch', 'recompetes']) {
    for (const limit of [1, 100]) await prepare(operation, { limit, query: 'SEC' }, {});
    for (const limit of [0, 101, 1.5, NaN]) await assert.rejects(prepare(operation, { limit }, {}));
  }
  await assert.rejects(prepare('riaSearch', { query: ' ', limit: 1 }, {}));
  assert.deepEqual((await prepare('riaSearch', { query: ' Vanguard ', limit: 1 }, { qs: { limit: 1 } })).qs, { limit: 1, q: 'Vanguard' });
});

test('n8n resolves the new preview and preserves older workflow defaults', () => {
  const { NodeHelpers } = require('n8n-workflow');
  const resolve = (version, parameters) => NodeHelpers.getNodeParameters(
    description.properties, parameters, true, false, {typeVersion: version}, description
  );
  assert.deepEqual(resolve(2, {}), {resource: 'feed', operation: 'freshness'});
  assert.equal(resolve(1, {}).operation, 'liveAudit');
  assert.equal(resolve(1, {operation: 'getRadar'}).limit, 20);
  assert.equal(resolve(2, {resource: 'filing', operation: 'riaSearch'}).query, 'vanguard');
});
