import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { LessonDeck } from "@/components/app/LessonDeck";
import { initialDemo } from "@/lib/demo-engine";

const mode = vi.hoisted(() => ({ guest: false }));
vi.mock("@/components/app/DemoProvider", () => ({
  useDemo: () => ({ ...mode, state: initialDemo(), setState: vi.fn(), ready: true, setActiveModule: vi.fn() }),
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, search, hash, hashScrollIntoView: _scroll, children, ...props }: { to: string; search?: { panel?: string }; hash?: string; hashScrollIntoView?: boolean; children: ReactNode }) =>
    <a {...props} href={to + (search?.panel ? `?panel=${search.panel}` : "") + (hash ? `#${hash}` : "")}>{children}</a>,
}));
vi.mock("@/components/app/DeckVisual", () => ({ DeckVisual: () => null }));
vi.mock("framer-motion", () => ({
  useReducedMotion: () => true,
  AnimatePresence: ({ children }: { children: ReactNode }) => children,
  motion: {
    section: ({ children }: { children: ReactNode }) => <section>{children}</section>,
    div: ({ children }: { children: ReactNode }) => <div>{children}</div>,
    span: ({ children }: { children: ReactNode }) => <span>{children}</span>,
  },
}));
afterEach(cleanup);

describe("card 15 return to the Tower", () => {
  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])("signed-in module %i returns to Get Started tasks", (n) => {
    mode.guest = false;
    render(<LessonDeck n={n} />);
    fireEvent.click(screen.getByRole("button", { name: "Go to slide 15" }));
    expect(screen.getByRole("link", { name: "Equity Tower" })).toHaveAttribute("href", "/dashboard#tower-next-task");
  });
  it("keeps Module 1 guests in their own session Tower", () => {
    mode.guest = true;
    render(<LessonDeck n={1} />);
    fireEvent.click(screen.getByRole("button", { name: "Go to slide 15" }));
    expect(screen.getByRole("link", { name: "Equity Tower" })).toHaveAttribute("href", "/demo?panel=tower#tower-next-task");
  });
});