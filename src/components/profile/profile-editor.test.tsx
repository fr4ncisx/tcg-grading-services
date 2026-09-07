import { describe, expect, it } from "vitest";
import { ProfileEditor } from "./profile-editor";

describe("ProfileEditor", () => {
  it("exports the interactive profile editor component", () => {
    expect(ProfileEditor).toBeTypeOf("function");
  });
});
