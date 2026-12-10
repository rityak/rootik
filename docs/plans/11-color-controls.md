# Stage 11 — Color Controls

**Status:** Done  
**Phase:** Stage Checkup complete  
**Authorized:** 2026-12-09 — третья группа [общей дорожной карты](component-completion-roadmap.md).

## Goal

Добавить ColorPicker и ColorSwatches в текущем OKLCH/native подходе, без старого color engine и новых зависимостей. Baseline: 129 core, 154 browser, 19 compiled TSX.

## Design / Technical Approach

- ColorValue — отдельный публичный finite OKLCH + alpha контракт; существующий OklchColor темы не менять. Нормализация l/c/h совместима с color.ts, alpha ограничена [0,1]. Controlled/default/null, явный onValueChange.
- ColorPicker: native color chooser для sRGB-проекции, редактируемый текстовый draft для hex/rgb/oklch с alpha, каналы L/C/H/alpha через существующие NumberInput/Slider. Не терять alpha при смене RGB. Смена редактора не должна скрыто заменять исходный OKLCH только из-за sRGB preview.
- Отдельная строгая валидация цвета: текущий parseColorToOklch использует fallback на неизвестном вводе и теряет alpha, поэтому его нельзя выдавать за валидатор draft. Reuse srgbToOklch/oklchToSrgb/formatOklch после проверки, без изменения theme parser fallback.
- Ref/native атрибуты ColorPicker — на фокусируемом text input; FormData — только canonical принятый цвет, не канальные промежуточные значения. Некорректный draft сохраняется с native custom validity, required/reset/cancelled reset/external form/disabled Fieldset/first legend/readonly сохраняют ownership.
- ColorSwatches: именованные options со стабильными IDs, color preview и disabled. Controlled/default ID, native RadioGroup/name/form/required/keyboard/reset, статический renderOption. Не заменять invalid color fallback-ом и не полагаться только на цвет для label/selection; полная прозрачность и одинаковые цвета остаются различимы текстом/checked.
- Preview и каналы — текущие semantic tokens, без нового blur и без обязательного gradient plane. Native chooser сохраняет OS UX, inline controls работают при minimal/reduced preferences. Alpha preview при необходимости использует статическую геометрию, не CSS gradients в minimal.

## File Structure

src/controls/{color-picker,color-swatches}.tsx и color-controls.css; private color-value helper; Collections/Color stories и settings composition; browser/consumer fixtures; guide color-controls.md.

## Non-Goals

CSS Color parser всех форматов/имен, ICC/CMYK, eyedropper/network, WebGL/SVG shader plane, новый theme engine, публикация или runtime deps. Принятый поддерживаемый формат явно описать в guide, неизвестный ввод не принимать молча.

## Verification Criteria

- Pure finite/alpha/gamut conversion и strict invalid input; контролируемое принятие/отказ, channels/query/reset/forms/disabled/legend; swatch IDs/labels/keyboard/empty/invalid/options change.
- SSR/hydration с прозрачностью, отсутствие browser globals на сервере; generic/named exports и zero deps; native chooser payload проверен в Chromium, OS UI честно отделён от inline controls.
- Сохранить 154 старых browser scenarios, installed tarball и 19 примеров; добавить новые meaningful browser/consumer/compiled recipes, live Ladle dark/light rich/minimal, 360px/20px и nested Provider.
- Check/stories/browser/consumer, API/CSS/docs review, актуальные roadmap/audit/baseline/todo/memory, clean. Затем этап 12, общая цель остаётся активной.

## Result / Stage Checkup

- Реализованы оба core export и ColorValue; строгий parser не меняет theme fallback. Динамические/invalid/duplicate/пустые палитры не обходят required, controlled rejection и reset сохраняют ownership.
- `bun run check`, `build:stories`, **174/174 browser** (154 прежних + 20 новых), installed tarball types/SSR/hydration/native forms/assets/tree-shaking и **21 TSX-пример** проходят.
- Live Ladle проверен desktop dark/rich, 360px/20px light/minimal и nested dark/minimal Modal; console/page errors отсутствуют. Сложный first-legend fixture сохранён в browser suite отдельно от основной истории.
- API/CSS/docs review выполнен: no runtime deps/blur/gradients, semantic token checker и private helpers; guide, ревизия 131 core + 29 optional, baseline и DEC-020 обновлены. Системное окно chooser зависит от ОС и не автоматизировано.
- Build artifacts очищены через clean, созданный Ladle остановлен; временные stage11 logs/screenshots удалены. Общая цель остаётся активной: дальше Timer/Spoiler/Indicator; ещё 42 поведения и 33 recipes.
