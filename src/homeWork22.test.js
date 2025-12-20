import { promisify, Parallel } from "./homeWork22";

describe("Check promisify function", () => {
  it("promisify is function", () => expect(promisify).toBeInstanceOf(Function));
  it("promisify() returns function", () =>
    expect(promisify()).toBeInstanceOf(Function));
  it("promisify(test)() was rejected with 'Кол-во аргументов = 0'", async () => {
    function testNoParams() {}
    await expect(promisify(testNoParams)()).rejects.toBe(
      "Кол-во аргументов = 0",
    );
  });
  it("promisify(test)() returns Promise", () => {
    function test(callBack) {
      callBack(null);
    }
    expect(promisify(test)()).toBeInstanceOf(Promise);
  });
  it("promisify(test)() was resolved", async () => {
    function sum(a, b, callBack) {
      callBack(null, a + b);
    }
    const params = [1, 2];
    const result = params[0] + params[1];
    const promisifiedTest = promisify(sum);

    await expect(promisifiedTest(0)).resolves.toBe(NaN);
    await expect(promisifiedTest(...params)).resolves.toBe(result);
    await expect(promisifiedTest(...params, ...params)).resolves.toBe(result);
  });
  it("promisify(test)() was rejected", async () => {
    function sumReject(a, b, callBack) {
      callBack(a + b);
    }
    const params = [1, 2];
    const result = params[0] + params[1];
    const promisifiedTest = promisify(sumReject);

    await expect(promisifiedTest(...params)).rejects.toBe(result);
    await expect(promisifiedTest(...params, ...params)).rejects.toBe(result);
  });
});

describe("Check Parallel class", () => {
  it("class Parallel has methods with one param: job and done", () => {
    const runner = new Parallel();
    expect(runner).toHaveProperty("job");
    expect(runner.job).toBeInstanceOf(Function);
    expect(runner.job).toHaveLength(1);
    expect(runner).toHaveProperty("done");
    expect(runner.done).toBeInstanceOf(Function);
    expect(runner.done).toHaveLength(1);
  });

  jest.useFakeTimers();
  it("check work process without jobs", () => {
    const runner = new Parallel(2);
    const processResults = jest.fn();

    runner.done(processResults);

    expect(processResults).not.toHaveBeenCalled();

    jest.runAllTimers();

    expect(processResults).toHaveBeenCalledTimes(1);
    expect(processResults).toHaveBeenCalledWith([]);
  });
  it("check work process with jobs", async () => {
    const runner = new Parallel(2);
    const processResults = jest.fn();
    const task1 = jest.fn();
    const task2 = jest.fn();
    const task3 = jest.fn();

    runner
      .job((done) =>
        setTimeout(() => {
          task1();
          done("A");
        }, 1000),
      )
      .job((done) =>
        setTimeout(() => {
          task2();
          done("B");
        }, 500),
      )
      .job((done) =>
        setTimeout(() => {
          task3();
          done("C");
        }, 300),
      )
      .done(processResults);

    expect(task1).not.toHaveBeenCalled();
    expect(task2).not.toHaveBeenCalled();
    expect(task3).not.toHaveBeenCalled();
    expect(processResults).not.toHaveBeenCalled();

    jest.runAllTimers();

    expect(task1).toHaveBeenCalledTimes(1);
    expect(task2).toHaveBeenCalledTimes(1);
    expect(task3).toHaveBeenCalledTimes(1);
    expect(processResults).toHaveBeenCalledTimes(1);
    expect(processResults).toHaveBeenCalledWith(["A", "B", "C"]);
  });
});
