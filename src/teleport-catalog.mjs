const headerBudget = 6000;
const bodyBudget = 2000;
const lateTimerGrace = 120;
const maxCatalogBytes = 1024 * 1024;

export async function readTeleportCatalog(url, fetchCatalog = fetch) {
  const controller = new AbortController();
  const abort = () => controller.abort(new DOMException('Teleport catalog timed out', 'TimeoutError'));
  let timer;
  function arm(milliseconds) {
    const deadline = performance.now() + milliseconds;
    timer = setTimeout(() => {
      // A delayed timeout and a completed response can both be queued after a long task.
      // Give ready network continuations one bounded chance to run first.
      if (performance.now() >= deadline + lateTimerGrace) timer = setTimeout(abort, lateTimerGrace);
      else abort();
    }, milliseconds);
  }

  arm(headerBudget);
  try {
    const response = await fetchCatalog(url, {credentials:'same-origin',signal:controller.signal});
    clearTimeout(timer);
    if (!response.ok) {
      controller.abort();
      throw Object.assign(Error('Location unavailable'), {status:response.status});
    }

    // A blocked renderer can deliver the headers just before the overdue
    // transport timer runs. Start a fresh, bounded read of the received body.
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    arm(bodyBudget);
    let bytes = 0;
    let json = '';
    try {
      for (;;) {
        const {value,done} = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > maxCatalogBytes) {
          controller.abort();
          throw Error('Teleport catalog exceeds the size limit');
        }
        json += decoder.decode(value, {stream:true});
      }
    } finally {
      reader.releaseLock();
    }
    return JSON.parse(json + decoder.decode());
  } finally {
    clearTimeout(timer);
  }
}
