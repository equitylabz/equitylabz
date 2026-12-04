import { Link } from "@tanstack/react-router";
import type { ComponentProps } from "react";
import { useDemo } from "./DemoProvider";

export function DemoLink(props: ComponentProps<typeof Link>) {
  const { guest } = useDemo();
  if (!guest) return <Link {...props} />;
  const panel =
    props.to === "/portfolio"
      ? "portfolio"
      : props.to === "/watchlist"
        ? "watchlist"
        : props.to === "/radar"
          ? "radar"
          : props.to === "/coach"
            ? "coach"
            : props.to === "/coach/setup"
              ? "coach-setup"
              : "lessons";
  return (
    <Link
      to="/demo"
      search={{ panel }}
      className={props.className}
      onClick={props.onClick}
      title={props.title}
    >
      {props.children}
    </Link>
  );
}
