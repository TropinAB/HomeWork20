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

export function User() {
  this.askName = function () {
    this.name = prompt("Введите Ваше имя:");
    return this;
  };
  this.askAge = function () {
    this.age = +prompt("Введите Ваш возраст:");
    return this;
  };
  this.showAgeInConsole = function () {
    console.log(`Возраст: ${this.age}`);
    return this;
  };
  this.showNameInAlert = function () {
    alert(`Имя: ${this.name}`);
    return this;
  };

  return this;
}

export function ForceConstructor(...params) {
  if (!(this instanceof ForceConstructor))
    return new ForceConstructor(...params);
  let id = 1;
  params.forEach((param) => (this[`param${id++}`] = param));
  return this;
}

export function curry(func) {
  if (!(func instanceof Function)) {
    throw new Error("Передана НЕ функция!");
  }
  const params = [];
  return function getParam(param) {
    params.push(param);
    if (params.length < func.length) {
      return getParam;
    } else {
      return func(...params);
    }
  };
}
