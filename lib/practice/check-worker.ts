// This program is sent only to a worker inside the existing opaque-origin sandbox.
// Test fixtures are hidden in the exercise UI, not secret from browser inspection.
export const practiceCheckWorker = String.raw`
self.onmessage = event => {
  const send = self.postMessage.bind(self);
  const {source, tests, entry, preserveInput} = event.data;
  const encode = value => {
    if (value === undefined) return 'undefined';
    const text = JSON.stringify(value, (_key, item) => {
      if (typeof item === 'number' && !Number.isFinite(item)) throw new Error('Return finite numbers.');
      if (typeof item === 'bigint' || typeof item === 'function' || typeof item === 'symbol') throw new Error('Return JSON-compatible values.');
      if (item && typeof item === 'object' && !Array.isArray(item)) return Object.fromEntries(Object.entries(item).sort(([a], [b]) => a.localeCompare(b)));
      return item;
    });
    if (text === undefined || text.length > 20000) throw new Error('The returned value is too large or unsupported.');
    return text;
  };
  try {
    if (typeof source !== 'string' || source.length > 50000 || !/^[A-Za-z_$][\w$]*$/.test(entry) || !Array.isArray(tests) || tests.length > 20) throw new Error('Invalid check request.');
    console.log = console.info = console.warn = console.error = () => {};
    const solve = new Function('"use strict";\n' + source + '\n;return ' + entry + ';')();
    if (typeof solve !== 'function') throw new Error('Define the required function: ' + entry + '(input).');
    const results = tests.map(test => {
      try {
        const input = structuredClone(test.input), before = encode(input);
        const actual = solve(input);
        if (preserveInput && (encode(input) !== before || actual === input)) throw new Error('Return a new array without changing the input.');
        if (actual && typeof actual.then === 'function') throw new Error('Return a value directly; async functions are not supported here.');
        const actualText = encode(actual), expectedText = encode(test.expected);
        return {passed:actualText === expectedText,actualText:actualText.slice(0,2000),expectedText:expectedText.slice(0,2000)};
      } catch (error) {return {passed:false,error:String(error?.message || error).slice(0,400)};}
    });
    send({results});
  } catch (error) {send({error:String(error?.message || error).slice(0,400)});}
};
`;
