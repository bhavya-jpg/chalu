// @vitest-environment jsdom
import { it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { AnswerChoices } from "./AnswerChoices";
it("allows unknown answers using Hindi accessible names", () => {
  const pick = vi.fn();
  render(<AnswerChoices field="ageBand" pick={pick} />);
  fireEvent.click(screen.getByRole("button", { name: "पता नहीं" }));
  expect(pick).toHaveBeenCalledWith("unsure");
});
