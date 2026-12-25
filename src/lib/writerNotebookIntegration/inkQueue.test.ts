import { createInkQueue } from './inkQueue';

it('retains the failed batch and saves later gestures in order after retry', async () => {
  const persist = vi.fn().mockRejectedValueOnce(new Error('quota')).mockResolvedValue(undefined);
  const report = vi.fn();
  const queue = createInkQueue(persist, report);
  const first = { put: [], remove: ['a'] };
  const second = { put: [], remove: ['b'] };
  queue.add(first);
  await vi.waitFor(() => { expect(report).toHaveBeenLastCalledWith('failed'); });
  queue.add(second);
  expect(persist).toHaveBeenCalledTimes(1);
  queue.retry();
  await vi.waitFor(() => { expect(report).toHaveBeenLastCalledWith('saved'); });
  expect(persist.mock.calls).toEqual([[first], [first], [second]]);
  expect(queue.pending()).toBe(false);
});

it('ignores repeated retries during a save and after completion', async () => {
  const persist = vi.fn().mockResolvedValue(undefined);
  const queue = createInkQueue(persist, vi.fn());
  queue.add({ put: [], remove: ['a'] });
  queue.retry();
  await vi.waitFor(() => { expect(queue.pending()).toBe(false); });
  queue.retry();
  expect(persist).toHaveBeenCalledOnce();
});
