import { useEffect, useState } from "react";
import { Input } from "../controls/form";
import { uniqueIds } from "../data/table-model";
import { Callout } from "../typography/callout";
import { Kbd } from "../typography/code";
import { Modal, type ModalProps } from "./modal";
export interface ShortcutItem {
  readonly id: string;
  readonly label: string;
  readonly keys: readonly string[];
  readonly description?: string;
}
export interface ShortcutGroup {
  readonly id: string;
  readonly label: string;
  readonly items: readonly ShortcutItem[];
}
export interface ShortcutsSheetProps extends Omit<ModalProps, "children"> {
  readonly groups: readonly ShortcutGroup[];
  readonly searchable?: boolean;
  readonly searchLabel?: string;
  readonly emptyLabel?: string;
  readonly invalidDataLabel?: string;
}
export function ShortcutsSheet({
  groups,
  open,
  searchable = true,
  searchLabel = "Search shortcuts",
  emptyLabel = "No shortcuts found",
  invalidDataLabel = "Shortcut and group IDs must be unique",
  title = "Keyboard shortcuts",
  size = "lg",
  ...rest
}: ShortcutsSheetProps) {
  const [query, setQuery] = useState("");
  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);
  const valid =
    uniqueIds(groups.map((group) => group.id)) &&
    uniqueIds(groups.flatMap((group) => group.items.map((item) => item.id)));
  const needle = searchable ? query.trim().toLocaleLowerCase() : "";
  const rows = valid
    ? groups
        .map((group) => ({
          ...group,
          items: group.items.filter((item) =>
            `${group.label} ${item.label} ${item.description ?? ""} ${item.keys.join(" ")}`
              .toLocaleLowerCase()
              .includes(needle),
          ),
        }))
        .filter((group) => group.items.length)
    : [];
  return (
    <Modal {...rest} title={title} size={size} open={open}>
      {searchable && (
        <Input
          aria-label={searchLabel}
          placeholder={searchLabel}
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
        />
      )}
      {!valid ? (
        <Callout role="alert" tone="danger">
          {invalidDataLabel}
        </Callout>
      ) : !rows.length ? (
        <p role="status">{emptyLabel}</p>
      ) : (
        <div className="rk-shortcuts-sheet">
          {rows.map((group) => (
            <section key={group.id}>
              <h3>{group.label}</h3>
              <dl>
                {group.items.map((item) => (
                  <div key={item.id} className="rk-shortcut-row">
                    <dt>
                      <span>{item.label}</span>
                      {item.description && (
                        <span className="rk-shortcut-description">{item.description}</span>
                      )}
                    </dt>
                    <dd>
                      {item.keys.map((key, index) => (
                        // biome-ignore lint/suspicious/noArrayIndexKey: Keys are ordered stateless display slots; repeated key labels are valid.
                        <span key={`${index}:${key}`} className="rk-shortcut-key">
                          {index > 0 && <span aria-hidden="true">+</span>}
                          <Kbd>{key}</Kbd>
                        </span>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      )}
    </Modal>
  );
}
