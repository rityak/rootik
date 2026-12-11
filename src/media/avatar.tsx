import type { CSSProperties, HTMLAttributes, Ref } from "react";
import { uniqueIds } from "../data/table-model";
import { cx } from "../lib/cx";
import { Callout } from "../typography/callout";
import { ImageContent } from "./image-content";

export interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly name: string;
  readonly src?: string;
  readonly size?: "sm" | "md" | "lg";
  readonly initials?: string;
}
export function Avatar({ ref, name, src, initials, size = "md", className, children, ...rest }: AvatarProps) {
  const words = name.trim().split(/\s+/u).filter(Boolean);
  const text =
    initials ??
    (words.length > 1 ? [words[0], words.at(-1)] : words)
      .map((word) => Array.from(word ?? "")[0] ?? "")
      .join("")
      .toLocaleUpperCase("en");
  return (
    <div
      role="img"
      aria-label={name}
      {...rest}
      ref={ref}
      className={cx("rk-avatar", className)}
      data-rk-size={size}
    >
      <ImageContent
        key={src ?? ""}
        src={src}
        alt=""
        fallback={<span aria-hidden="true">{text || "?"}</span>}
      />
      {children}
    </div>
  );
}
export interface AvatarPerson {
  readonly id: string;
  readonly name: string;
  readonly src?: string;
  readonly initials?: string;
}
export interface AvatarGroupProps extends Omit<HTMLAttributes<HTMLUListElement>, "children"> {
  readonly ref?: Ref<HTMLUListElement>;
  readonly people: readonly AvatarPerson[];
  readonly maxVisible?: number;
  readonly size?: AvatarProps["size"];
  readonly label?: string;
  readonly formatOverflow?: (count: number) => string;
}
export function AvatarGroup({
  ref,
  people,
  maxVisible = 5,
  size = "md",
  label = "People",
  formatOverflow = (count) => `${count} more people`,
  className,
  style,
  ...rest
}: AvatarGroupProps) {
  const limit = Number.isFinite(maxVisible) ? Math.min(100, Math.max(0, Math.floor(maxVisible))) : 5;
  const valid = uniqueIds(people.map((person) => person.id));
  return (
    <ul
      aria-label={label}
      {...rest}
      ref={ref}
      className={cx("rk-avatar-group", className)}
      style={{ "--rk-avatar-visible": limit, ...style } as CSSProperties}
    >
      {valid ? (
        <>
          {people.slice(0, limit).map((person) => (
            <li key={person.id}>
              <Avatar name={person.name} src={person.src} initials={person.initials} size={size} />
            </li>
          ))}
          {people.length > limit && (
            <li>
              <span
                className="rk-avatar rk-avatar-overflow"
                data-rk-size={size}
                role="img"
                aria-label={formatOverflow(people.length - limit)}
              >
                +{people.length - limit}
              </span>
            </li>
          )}
        </>
      ) : (
        <li>
          <Callout tone="danger" role="alert">
            Person IDs must be unique
          </Callout>
        </li>
      )}
    </ul>
  );
}
