// Pure teaching model. No financial API or external requests.
export function reviewers(amount, newPayee, highRisk, prohibited) {
  if (prohibited) return 0;
  return amount >= 50 || newPayee || highRisk ? 2 : 1;
}

export const initial = { version: 1, amount: 50, votes: [], stage: 'pending', log: [] };

export function transition(state, event) {
  if (event === 'reset') return initial;
  const record = (action, patch = {}) => ({
    ...state,
    ...patch,
    log: [...state.log, { version: state.version, action }],
  });
  const pending = state.stage === 'pending' || state.stage === 'partial';
  const editable = pending || state.stage === 'approved';
  if (editable && event === 'edit')
    return record('edit', {
      version: state.version + 1,
      amount: state.amount === 50 ? 75 : 50,
      votes: [],
      stage: 'pending',
    });
  if (editable && event === 'expire') return record('expire', { stage: 'expired' });
  if (pending) {
    if (event === 'reject') return record('reject', { stage: 'rejected' });
    if (event === 'maker') return record('maker');
    if (event === 'payment' || event === 'risk') {
      if (state.votes.includes(event)) return record('duplicate');
      return record(event, {
        votes: [...state.votes, event],
        stage: state.votes.length ? 'approved' : 'partial',
      });
    }
  }
  if (state.stage === 'approved') {
    if (event === 'revoke') return record('revoke', { stage: 'blocked' });
    if (event === 'dispatch') return record('dispatch', { stage: 'executing' });
  }
  if (state.stage === 'executing') {
    if (event === 'timeout') return record('timeout', { stage: 'unknown' });
    if (event === 'receipt') return record('receipt', { stage: 'completed' });
  }
  if (state.stage === 'unknown' && event === 'reconcile') return record('reconcile', { stage: 'completed' });
  return state;
}
