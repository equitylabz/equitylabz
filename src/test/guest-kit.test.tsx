import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModuleKit } from "@/components/app/ModuleKit";
const mode = vi.hoisted(() => ({ guest: true }));
vi.mock("@/components/app/DemoProvider", () => ({useDemo: () => mode}));
vi.mock("@/components/app/LessonDeck", () => ({LessonDeck: () => <p>Showcase slides</p>}));
vi.mock("@tanstack/react-router", () => ({Link: ({children}: {children: React.ReactNode}) => <a href="/auth">{children}</a>}));
afterEach(cleanup);
describe("shared teaching kit guest access", () => {
 it("Module 1 remains a showcase but does not reveal a teacher guide or answer key", () => {
  mode.guest=true; render(<ModuleKit n={1}/>);
  expect(screen.getByText("Showcase slides")).toBeTruthy();
  fireEvent.mouseDown(screen.getByRole("tab",{name:"Teacher guide"})); fireEvent.click(screen.getByRole("tab",{name:"Teacher guide"}));
  expect(screen.queryByText("Learning objectives")).toBeNull();
  fireEvent.mouseDown(screen.getByRole("tab",{name:"Answer key"})); fireEvent.click(screen.getByRole("tab",{name:"Answer key"}));
  expect(screen.queryByRole("button",{name:"Reveal answer key"})).toBeNull();
 });
 it("blocks Module 2 regardless of presentation role", () => {
  mode.guest=true; render(<ModuleKit n={2}/>);
  expect(screen.getByText("Module locked")).toBeTruthy(); expect(screen.queryByRole("tab")).toBeNull();
 });
 it("keeps signed-in Module 2 slides and teaching tabs available", () => {
  mode.guest=false; render(<ModuleKit n={2}/>);
  expect(screen.getByText("Showcase slides")).toBeTruthy(); expect(screen.getByRole("tab",{name:"Teacher guide"})).toBeTruthy(); expect(screen.getByRole("tab",{name:"Answer key"})).toBeTruthy();
 });
});
