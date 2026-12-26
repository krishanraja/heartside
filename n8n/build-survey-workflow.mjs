// Builds the thank-you survey's counter as an n8n workflow file, switched off.
//   node n8n/build-survey-workflow.mjs OUTPUT_PATH
// The file in this folder has no address, no credential and no table: whoever installs it sets them in n8n
// (shopify/apps/thank-you-survey/README.md).
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { accept, addOne } from './survey-steps.mjs';

const text = (id) => ({ id, displayName: id, required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true });
export const code = (fn, args) => `${fn}\nreturn [{ json: ${fn.name}(${args}) }];`;

export function buildSurveyWorkflow() {
  const nodes = [], connections = {};
  const add = (name, type, typeVersion, parameters, extra = {}) => nodes.push({ id: name.toLowerCase().replaceAll(' ', '-'), name, type: `n8n-nodes-base.${type}`, typeVersion, position: [nodes.length * 220, 0], parameters, ...extra });
  const link = (from, to, output = 0) => { ((connections[from] ??= { main: [] }).main[output] ??= []).push({ node: to, type: 'main', index: 0 }); };
  const table = { __rl: true, mode: 'id', value: '' };
  const same = { matchType: 'allConditions', filters: { conditions: ['week_start', 'answer'].map((keyName) => ({ keyName, condition: 'eq', keyValue: `={{ $('Accept').first().json.${keyName} }}` })) } };

  // Shopify signs the token with the app's own secret (HS256), so a request without one never reaches the counter.
  add('Webhook', 'webhook', 2.1, { httpMethod: 'POST', path: '', authentication: 'jwtAuth', responseMode: 'responseNode', options: { allowedOrigins: '*' } });
  add('Accept', 'code', 2, { mode: 'runOnceForAllItems', jsCode: code(accept, '$input.first().json, new Date()') });
  add('On the list', 'if', 2.2, { conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 2 }, combinator: 'and', conditions: [{ id: 'ok', leftValue: '={{ $json.httpStatus === 0 }}', rightValue: true, operator: { type: 'boolean', operation: 'true', singleValue: true } }] }, options: {} });
  add('Count so far', 'dataTable', 1.1, { resource: 'row', operation: 'get', dataTableId: table, ...same, returnAll: true }, { alwaysOutputData: true });
  add('Add one', 'code', 2, { mode: 'runOnceForAllItems', jsCode: code(addOne, "$('Accept').first().json, $input.all().map((item) => item.json)") });
  add('Keep the count', 'dataTable', 1.1, { resource: 'row', operation: 'upsert', dataTableId: table, ...same, columns: { mappingMode: 'defineBelow', value: { week_start: '={{ $json.week_start }}', answer: '={{ $json.answer }}', count: '={{ $json.count }}' }, schema: [text('week_start'), text('answer'), { ...text('count'), type: 'number' }] }, options: {} });
  add('Counted', 'respondToWebhook', 1.5, { respondWith: 'noData', options: { responseCode: 204 } });
  add('Refused', 'respondToWebhook', 1.5, { respondWith: 'noData', options: { responseCode: 400 } });
  for (const pair of [['Webhook', 'Accept'], ['Accept', 'On the list'], ['On the list', 'Count so far', 0], ['On the list', 'Refused', 1], ['Count so far', 'Add one'], ['Add one', 'Keep the count'], ['Keep the count', 'Counted']]) link(...pair);

  return { name: 'Heartside: thank-you survey counter', active: false, nodes, connections,
    settings: { executionOrder: 'v1', executionTimeout: 30, saveDataSuccessExecution: 'none', saveDataErrorExecution: 'none', saveManualExecutions: false, saveExecutionProgress: false } };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.length !== 3) throw new Error('Usage: node n8n/build-survey-workflow.mjs OUTPUT_PATH');
  writeFileSync(process.argv[2], JSON.stringify(buildSurveyWorkflow(), null, 2) + '\n');
}
