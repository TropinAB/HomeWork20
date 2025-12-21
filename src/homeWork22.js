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

export class Parallel {
  constructor(parallelCount) {
    this._parallelCount = parallelCount ?? 1;
    this._tasks = []; // массив накопленных задач
    this._taskID = 0; // ID текущей задачи
    this._tasksRunned = 0; // кол-во запущенных задач
    this._results = []; // массив результатов
  }

  job(task) {
    this._tasks.push(task);
    return this;
  }

  done(callBack) {
    function runTask(taskID) {
      setTimeout(() => {
        this._tasks[taskID]((result) => {
          this._results[taskID] = result; // сохранить результат
          this._tasksRunned--; // задача завершила свою работу
          // запуск следующей задачи
          this.done(callBack);
        });
      });
      this._tasksRunned++; // задача запущена
    }

    if (this._tasksRunned === 0 && this._taskID === this._tasks.length) {
      setTimeout(() => {
        callBack(this._results); // вернуть результат асинхронно
        this._results = []; // очистить результаты
      });
      this._tasks = []; // очистить задачи
    } else {
      while (
        this._taskID < this._tasks.length &&
        this._tasksRunned < this._parallelCount
      ) {
        // запустить задачу
        runTask.call(this, this._taskID++);
      }
    }
  }
}

export async function fetchRetry(url, retries = 1, delay = 1000) {
  let response = null;
  while (retries-- > 0) {
    try {
      response = await fetch(url);
      if (response.ok) break;
    } catch (error) {
      if (retries === 0) throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
  return response;
}

export function debounce(actor, delay) {
  let timerID = 0;
  return function (...params) {
    const context = this;
    if (timerID) clearTimeout(timerID);
    timerID = setTimeout(() => actor.call(context, ...params), delay);
  };
}

export function serialProcess(dataArray = [], processor) {
  return new Promise((resolve) => {
    const resultArray = [];
    let index = 0;

    async function processNextItem() {
      console.log("processNextItem", index);
      if (index >= dataArray.length) {
        resolve(resultArray); // все записи обработаны
      } else {
        const itemPromise = new Promise((resolveItem) => {
          console.log("Start processor");
          processor(dataArray[index], index, dataArray, resolveItem);
        });
        await itemPromise.then((result) => {
          console.log("Processed item", index, result);
          resultArray.push(result);
          console.log("resultArray:", resultArray);
          index++;
          processNextItem();
        });
      }
    }
    processNextItem();
  });
}
