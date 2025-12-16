function myBind(fn, context, ...params) {
  const storedContext = context || {};
  storedContext.storedFunction = fn;
  return function (...paramsOther) {
    return storedContext.storedFunction(...params, ...paramsOther);
  };
}

export function greet(greeting, punctuation) {
  return greeting + ", " + this.name + punctuation;
}

greet.myBind = function (context, ...params) {
  return myBind(greet, context, ...params);
};
