import {
  promisify,
  Parallel,
  fetchRetry,
  debounce,
  serialProcess,
} from "./homeWork22";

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
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("class Parallel has methods with one param: job and done", () => {
    const runner = new Parallel();
    expect(runner).toHaveProperty("job");
    expect(runner.job).toBeInstanceOf(Function);
    expect(runner.job).toHaveLength(1);
    expect(runner).toHaveProperty("done");
    expect(runner.done).toBeInstanceOf(Function);
    expect(runner.done).toHaveLength(1);
  });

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

global.fetch = jest.fn();

describe("Check fetchRetry function", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  const TEST_URL = "https://get.geojs.io";
  const DELAY = 10;
  const RETRIES = 5;
  const ERROR_MESSAGE = "Network error";
  const errorResponse = { ok: false };
  const successResponse = {
    ok: true,
    json: () => Promise.resolve({ data: "success" }),
  };

  it("fetchRetry is function", () =>
    expect(fetchRetry).toBeInstanceOf(Function));
  it("should succeed on first attempt", async () => {
    fetch.mockResolvedValue(successResponse);

    const response = await fetchRetry(TEST_URL, RETRIES, DELAY);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith(TEST_URL);
    expect(response).toBe(successResponse);
  });
  it("should retry on non-ok response and succeed", async () => {
    fetch
      .mockResolvedValueOnce(errorResponse)
      .mockResolvedValueOnce(successResponse);

    const response = await fetchRetry(TEST_URL, RETRIES, DELAY);

    expect(fetch).toHaveBeenCalledTimes(2);
    expect(fetch).toHaveBeenCalledWith(TEST_URL);
    expect(response).toBe(successResponse);
  });
  it("should throw after max retries", async () => {
    fetch.mockRejectedValue(new Error(ERROR_MESSAGE));

    await expect(fetchRetry(TEST_URL, RETRIES, DELAY)).rejects.toThrow(
      ERROR_MESSAGE,
    );

    expect(fetch).toHaveBeenCalledTimes(RETRIES);
  });
  test("should work with 0 retries", async () => {
    fetch.mockRejectedValue(new Error(ERROR_MESSAGE));

    await expect(fetchRetry(TEST_URL)).rejects.toThrow(ERROR_MESSAGE);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
  test("should respect delay between retries", async () => {
    jest.useFakeTimers();
    fetch
      .mockResolvedValueOnce(errorResponse)
      .mockResolvedValueOnce(errorResponse)
      .mockResolvedValueOnce(successResponse);

    const responsePromise = fetchRetry(TEST_URL, RETRIES, 1000);
    expect(fetch).toHaveBeenCalledTimes(1);

    await Promise.resolve(); // Важно!
    jest.advanceTimersByTime(1000);
    await Promise.resolve(); // Важно!

    expect(fetch).toHaveBeenCalledTimes(2);

    await Promise.resolve(); // Важно!
    jest.advanceTimersByTime(1000);
    await Promise.resolve(); // Важно!

    expect(fetch).toHaveBeenCalledTimes(3);

    const response = await responsePromise;
    expect(response).toBe(successResponse);
  });
});

describe("Check debounce function", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("debounce is function", () => expect(debounce).toBeInstanceOf(Function));
  it("debounce() returns function", () =>
    expect(debounce()).toBeInstanceOf(Function));
  it("debounce one call", () => {
    const actor = jest.fn();
    const debouncedActor = debounce(actor, 500);

    const message = "Test message";
    debouncedActor(message);
    jest.advanceTimersByTime(500);
    expect(actor).toHaveBeenCalledTimes(1);
    expect(actor).toHaveBeenCalledWith(message);
  });
  it("debounce many calls", () => {
    const actor = jest.fn();
    const debouncedActor = debounce(actor, 500);

    let message;
    for (let step = 1; step <= 5; step++) {
      message = `Test #${++step}`;
      debouncedActor(message);
      jest.advanceTimersByTime(200);
    }
    expect(actor).not.toHaveBeenCalled();
    jest.advanceTimersByTime(200);
    expect(actor).not.toHaveBeenCalled();
    jest.advanceTimersByTime(500);
    expect(actor).toHaveBeenCalledTimes(1);
    expect(actor).toHaveBeenCalledWith(message);
  });
  it("debounce call in context", () => {
    global.console.log = jest.fn();
    const user = {
      name: "Sam",
      greet: debounce(function (suffix) {
        console.log("Hi,", this.name, suffix);
      }),
    };

    user.greet("!");
    expect(console.log).not.toHaveBeenCalled();
    jest.advanceTimersByTime(500);
    expect(console.log).toHaveBeenCalledWith("Hi,", user.name, "!");

    console.log.mockClear();
  });
});

describe("Check serialProcess function", () => {
  it("serialProcess is function", () =>
    expect(serialProcess).toBeInstanceOf(Function));
  it("serialProcess() returns Promise", () =>
    expect(serialProcess()).toBeInstanceOf(Promise));

  const processor = jest.fn((el, index, list, done) => {
    console.log(`${el} start`);
    setTimeout(
      () => {
        console.log(`${el} end`);
        done(el * el);
      },
      (10 - el) * 10,
    );
  });

  it("serialProcess call with empty array", async () => {
    const testArray = [];
    const result = [];
    const promise = serialProcess(testArray, processor);
    await expect(promise).resolves.toEqual(result);
    expect(processor).not.toHaveBeenCalled();
  });
  it("serialProcess call with data", async () => {
    const testArray = [1, 2, 3, 4, 5];
    const result = [1, 4, 9, 16, 25];
    const promise = serialProcess(testArray, processor);
    await expect(promise).resolves.toEqual(result);
    expect(processor).toHaveBeenCalledTimes(5);
  });
});
