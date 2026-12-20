export function credits([cap, rate, start, seconds, incoming]) {
  const available = Math.min(cap, start + rate * seconds);
  const accepted = Math.min(incoming, Math.floor(available));
  return [available, accepted, incoming - accepted, available - accepted];
}
export function pods([r, w, c, u]) {
  const concurrent = r * w;
  const base = Math.ceil((concurrent * 100) / (c * u));
  const zone = Math.ceil(base / 2);
  return [concurrent, base, 3 * zone, 2 * zone];
}
export function savings([monthly, share, cents]) {
  const eligible = (monthly * share) / 100;
  return [eligible, (eligible * cents) / 100];
}
export const strategies = [
  [
    'Compliance',
    'Policy question',
    'Policy ka sawaal',
    'A / S02',
    'Retrieve the policy and cite the clause.',
    'Policy laao aur clause cite karo.',
  ],
  [
    'Risk',
    'Exposure analysis',
    'Exposure ka analysis',
    'A / S03',
    'Run a bounded read-only investigation.',
    'Limited read-only investigation chalao.',
  ],
  [
    'Protection',
    'Consequential action',
    'Account par action',
    'B / S04',
    'Wait for independent approval before execution.',
    'Execution se pehle independent approval lo.',
  ],
  [
    'Support',
    'Complaint status',
    'Complaint ka status',
    'C / S01',
    'Read the authorised record directly.',
    'Allowed record seedha padho.',
  ],
  [
    'Feedback',
    'Batch analysis',
    'Batch analysis',
    'C / S05',
    'Use the separate batch queue.',
    'Alag batch queue use karo.',
  ],
];
export function route(domain, intent, allowed, healthy) {
  if (!allowed) return ['Deny', 'Permission missing.', 'Permission nahi hai.'];
  if (domain !== intent)
    return [
      'Deny',
      'The requested capability is outside this domain.',
      'Yeh action is domain mein allowed nahi hai.',
    ];
  if (!healthy)
    return domain === 4
      ? [
          'S05',
          'Queue within the deadline or reject.',
          'Deadline mein queue karo ya reject karo.',
        ]
      : [
          'Defer',
          'No eligible capacity. Use only an approved alternative.',
          'Eligible capacity nahi hai. Sirf approved alternative use karo.',
        ];
  return strategies[domain].slice(3);
}
