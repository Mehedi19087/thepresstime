export function cacheNewsRequest(load) {
  let value;
  let expiresAt = 0;
  let pending;

  return {
    read: () => value,
    load() {
      if (Date.now() < expiresAt) return Promise.resolve(value);
      pending ??= Promise.resolve().then(load).then((result) => {
        value = result;
        expiresAt = Date.now() + 30_000;
        return result;
      }).finally(() => {
        pending = undefined;
      });
      return pending;
    },
  };
}
