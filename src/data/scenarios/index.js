// Real-World Scenarios: "what would you do if…" questions from production systems, with easy explanations
// of the tools involved. One file per group; the order here is the page order.
import concurrency from './concurrency.js';
import traffic from './traffic.js';
import reliability from './reliability.js';
import data from './data.js';
import frontend from './frontend.js';
import security from './security.js';
import incidents from './incidents.js';
import design from './design.js';

export const SCENARIO_GROUPS = [concurrency, traffic, reliability, data, frontend, security, incidents, design];

export const SCENARIO_COUNT = SCENARIO_GROUPS.reduce((n, g) => n + g.items.length, 0);
