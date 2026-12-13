// I(name, tag, one-liner, best for, how|how|how, good|good, limit|limit, Kisaan Mitra example, architect line)
export const I = (name, tag, one, best, how, good, limits, kisaan, say) => ({
  id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
  name, tag, one, best, how: how.split('|'), good: good.split('|'), limits: limits.split('|'), kisaan, say,
});
