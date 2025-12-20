import { promisify } from "./homeWork22";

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
