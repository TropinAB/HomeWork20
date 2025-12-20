export function promisify(func) {
  return function (...params) {
    return new Promise((resolve, reject) => {
      if (func.length === 0) reject("Кол-во аргументов = 0");
      // кол-во параметров должно быть меньше на 1, по сравнению с исходной функцией
      params.length = func.length - 1;
      func(...params, (error, result) =>
        error ? reject(error) : resolve(result),
      );
    });
  };
}
