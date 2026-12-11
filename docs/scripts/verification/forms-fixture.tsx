import { useState } from "react";
import { Button, Checkbox, Combobox, Fieldset, Input, NumberInput, Radio, RadioGroup } from "../../../src";
import { FormsSelectionDemo, PROFILE_OPTIONS } from "../../../src/stories/forms-selection-demo";

export function FormsFixture({ params }: { readonly params: URLSearchParams }) {
  const [legendCount, setLegendCount] = useState(0);
  return (
    <>
      <FormsSelectionDemo
        controlled={params.has("controlled")}
        empty={params.has("empty")}
        initiallyOpen={params.has("initial")}
      />
      <Fieldset
        disabled
        legend={
          <>
            <Button onClick={() => setLegendCount((value) => value + 1)}>Действие легенды</Button>
            <Combobox aria-label="Выбор в легенде" options={PROFILE_OPTIONS} />
          </>
        }
      >
        <Input aria-label="Заблокированное поле" />
      </Fieldset>
      <output aria-label="Действия легенды">{legendCount}</output>
    </>
  );
}

const MANY_OPTIONS = Array.from({ length: 60 }, (_, index) => ({
  value: String(index),
  label: `Вариант ${index}`,
  disabled: index === 1,
}));

export function PickerContracts() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [allowClose, setAllowClose] = useState(false);
  const [last, setLast] = useState("");
  return (
    <>
      <Button onClick={() => setAllowClose(true)}>Разрешить закрытие picker</Button>
      <Combobox
        aria-label="Контролируемый picker"
        options={MANY_OPTIONS}
        value="0"
        open={open}
        query={query}
        onQueryChange={setQuery}
        onValueChange={(value) => setLast(value ?? "null")}
        onOpenChange={(next) => {
          if (next || allowClose) setOpen(next);
        }}
      />
      <output aria-label="Запрошенный вариант">{last}</output>
    </>
  );
}

export function FormOwnership() {
  const [target, setTarget] = useState("owner-a");
  const [cancelled, setCancelled] = useState(false);
  const [mounted, setMounted] = useState(true);
  const [single, setSingle] = useState(false);
  return (
    <>
      <form
        id="owner-a"
        onReset={(event) => {
          if (cancelled) event.preventDefault();
        }}
      >
        <Button type="reset">Сброс A</Button>
      </form>
      <form
        id="owner-b"
        onReset={(event) => {
          if (cancelled) event.preventDefault();
        }}
      >
        <Button type="reset">Сброс B</Button>
      </form>
      <Button onClick={() => setTarget(target === "owner-a" ? "owner-b" : "owner-a")}>
        Сменить владельца
      </Button>
      <Button onClick={() => setCancelled(!cancelled)}>Отменять reset</Button>
      <Button onClick={() => setMounted(!mounted)}>Монтирование полей</Button>
      {mounted ? (
        <>
          <NumberInput aria-label="Внешнее число" form={target} defaultValue={2} />
          <Combobox aria-label="Внешний picker" form={target} options={MANY_OPTIONS} defaultValue="0" />
          <Checkbox label="Внешний checkbox" form={target} />
          <Radio
            label="Отдельный radio"
            name="standalone"
            form={target}
            checked={single}
            onChange={(event) => setSingle(event.currentTarget.checked)}
          />
          <RadioGroup
            form={target}
            name="external-radio"
            label="Внешняя группа"
            defaultValue="0"
            options={MANY_OPTIONS.slice(0, 3)}
          />
        </>
      ) : null}
    </>
  );
}
