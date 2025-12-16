import { greet } from "./homeWork20";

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
