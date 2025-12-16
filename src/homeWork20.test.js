import { greet, User, ForceConstructor } from "./homeWork20";

describe("Check greet function", () => {
  it("greet is function", () => expect(greet).toBeInstanceOf(Function));
  it("greet.myBind is function", () =>
    expect(greet.myBind).toBeInstanceOf(Function));
  it("greet.myBind returns a function", () =>
    expect(greet.myBind()).toBeInstanceOf(Function));
  it("test greet.myBind without additional params", () => {
    const person = { name: "Алиса" };
    const greetAlice = greet.myBind(person);
    expect(greetAlice("Привет", "!")).toEqual("Привет, Алиса!");
  });
  it("test greet.myBind with additional params", () => {
    const person = { name: "Алиса" };
    const greetAlice = greet.myBind(person, "Добрый вечер");
    expect(greetAlice(":)")).toEqual("Добрый вечер, Алиса:)");
  });
});

describe("Check User function", () => {
  const userName = "Андрей";
  const userAge = 50;
  global.prompt = jest
    .fn()
    .mockReturnValueOnce(userName)
    .mockReturnValueOnce(userAge);
  global.alert = jest.fn();
  global.console.log = jest.fn();

  it("User is object", () => expect(User).toBeInstanceOf(Object));
  it("User has methods", () => {
    const user = new User();
    expect(user).toHaveProperty("askName");
    expect(user.askName).toBeInstanceOf(Function);
    expect(user).toHaveProperty("askAge");
    expect(user.askAge).toBeInstanceOf(Function);
    expect(user).toHaveProperty("showAgeInConsole");
    expect(user.showAgeInConsole).toBeInstanceOf(Function);
    expect(user).toHaveProperty("showNameInAlert");
    expect(user.showNameInAlert).toBeInstanceOf(Function);
  });
  it("Test User methods", () => {
    prompt.mockClear();
    alert.mockClear();

    const user = new User();
    user.askName().askAge().showAgeInConsole().showNameInAlert();

    expect(prompt).toHaveBeenCalledTimes(2);
    expect(prompt).toHaveBeenCalledWith("Введите Ваше имя:");
    expect(prompt).toHaveBeenCalledWith("Введите Ваш возраст:");

    expect(user).toHaveProperty("name");
    expect(user.name).toBe(userName);
    expect(user).toHaveProperty("age");
    expect(user.age).toBe(userAge);

    expect(alert).toHaveBeenCalledTimes(1);
    expect(alert).toHaveBeenCalledWith(`Имя: ${userName}`);

    expect(console.log).toHaveBeenCalledTimes(1);
    expect(console.log).toHaveBeenCalledWith(`Возраст: ${userAge}`);
  });
});

describe("Check ForceConstructor function", () => {
  it("ForceConstructor is function", () =>
    expect(ForceConstructor).toBeInstanceOf(Function));
  it("ForceConstructor() returns Object", () =>
    expect(ForceConstructor()).toBeInstanceOf(Object));
  it("ForceConstructor() returns {}", () =>
    expect(ForceConstructor()).toEqual({}));
  it("ForceConstructor('abc', 1, ['a', 'b', 'c'], {a: 5, b: 'text'}) returns object with properties", () => {
    const testParams = ["abc", 1, ["a", "b", "c"], { a: 5, b: "text" }];
    const result = ForceConstructor(...testParams);
    expect(result).toMatchInlineSnapshot(`
     ForceConstructor {
       "param1": "abc",
       "param2": 1,
       "param3": [
         "a",
         "b",
         "c",
       ],
       "param4": {
         "a": 5,
         "b": "text",
       },
     }
    `);
  });
});
