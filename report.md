# PatternFly 5 to PatternFly 6 Migration Report

## Overview

This report documents the migration of quipucords-ui from PatternFly 5 (v5.3.x) to PatternFly 6 (v6.x). The migration touched 48 files, resulting in a net reduction of ~187 lines of code. All 262 tests pass, all 247 snapshots are valid, TypeScript compiles cleanly, and ESLint reports zero errors.

### Packages Updated

| Package | Before | After |
|---|---|---|
| `@patternfly/patternfly` | 5.3.1 | ^6.0.0 |
| `@patternfly/react-core` | 5.3.4 | ^6.0.0 |
| `@patternfly/react-icons` | 5.3.2 | ^6.0.0 |
| `@patternfly/react-styles` | 5.3.1 | ^6.0.0 |
| `@patternfly/react-table` | 5.3.4 | ^6.0.0 |

---

## Migration Approach

### Phase 1: Dependency Update

Updated all `@patternfly/*` versions in `package.json` and ran `npm install`.

### Phase 2: Automated Codemods

Ran `npx @patternfly/pf-codemods@latest ./src --v6 --fix`. The codemods handled many mechanical renames automatically:

- CSS class prefixes: `pf-v5-*` to `pf-v6-*` in JSX
- Component renames: `TextContent` to `Content`, `TextList`/`TextListItem` to `Content` with `component` prop
- `EmptyState` restructuring (partial): moved `EmptyStateHeader`, `EmptyStateIcon` into `EmptyState` props
- `ToolbarGroup` variant renames: `icon-button-group` to `action-group-plain`
- `ToolbarGroup` prop renames: `spacer` to `gap`, `alignRight` to `alignEnd`
- `ToolbarFilter` prop renames: `chips` to `labels`, `deleteChip` to `deleteLabel`
- `Modal`/`ModalVariant` imports moved to `@patternfly/react-core/deprecated`
- Token imports flagged with `t_temp_dev_tbd` placeholders where manual resolution was needed

**Codemods did NOT handle:**
- Deprecated Select component removal (completely removed from PF6, not just deprecated)
- Token value lookups (left `t_temp_dev_tbd` placeholders)
- `EmptyState` patterns that used standalone `<Title>` children (PF4-era pattern)
- CSS variable names in `.css` files
- `DropdownList` wrapper requirement for `DropdownItem` children
- OUIA ID prop changes on `MenuToggle`

### Phase 3: Manual Fixes

All remaining issues were fixed by hand (see detailed breakdown below).

### Phase 4: Snapshot Updates and Test Fixes

Updated all 247 snapshots and fixed hardcoded PF5 class name references in test assertions.

### Phase 5: Lint Auto-Fix

The codemods introduced formatting inconsistencies (tabs vs spaces, quote style, line length). Running `eslint --fix` resolved all 116 formatting errors.

---

## Issues Encountered and How They Were Fixed

### 1. Deprecated Select Component Fully Removed

**Severity: High (breaking, requires rewrite)**

The old `Select`, `SelectOption`, `SelectOptionObject`, `SelectVariant`, and `SelectProps` from `@patternfly/react-core/deprecated` were completely removed in PF6. This was the largest breaking change and required full rewrites.

**Files affected:**
- `MultiselectFilterControl.tsx`
- `SelectFilterControl.tsx`
- `FilterToolbar.tsx` (type definition)

**What changed:**

The old Select was a monolithic component with built-in toggle, variant system (`SelectVariant.checkbox`), and inline filter (`hasInlineFilter`, `onFilter`). PF6 replaces it with a composable pattern using separate components:

```tsx
// PF5 (old deprecated Select)
<Select
  variant={SelectVariant.checkbox}
  toggleId="my-toggle"
  onToggle={() => setOpen(!open)}
  selections={selected}
  onSelect={(_, value) => handleSelect(value)}
  isOpen={open}
  placeholderText="Filter..."
  hasInlineFilter
  onFilter={onOptionsFilter}
>
  <SelectOption key="a" value="Option A" />
</Select>

// PF6 (composable Select)
<Select
  isOpen={open}
  selected={selected}
  onSelect={(_event, value) => handleSelect(value)}
  onOpenChange={setOpen}
  toggle={toggleRef => (
    <MenuToggle ref={toggleRef} onClick={() => setOpen(!open)} isExpanded={open}>
      Filter...
    </MenuToggle>
  )}
>
  <TextInputGroup>
    <TextInputGroupMain value={filterText} onChange={(_, v) => setFilterText(v)} />
  </TextInputGroup>
  <SelectList>
    <SelectOption value="Option A" hasCheckbox isSelected={selected.includes("Option A")}>
      Option A
    </SelectOption>
  </SelectList>
</Select>
```

**Key differences:**
- Toggle is now a render prop accepting a `toggleRef`, using `MenuToggle`
- `onToggle` replaced by `onClick` on `MenuToggle` + `onOpenChange` on `Select`
- `selections` renamed to `selected`
- `onSelect` callback signature changed: `(_event, value)` instead of `(_, value)`; value is `string | number | undefined` instead of `string | SelectOptionObject`
- Checkbox variant: use `hasCheckbox` prop on individual `SelectOption` instead of `SelectVariant.checkbox`
- Inline filter: manually add `TextInputGroup`/`TextInputGroupMain` as a child, manage filter state yourself
- Options must be wrapped in `<SelectList>`
- `SelectOptionObject` type removed; values are plain strings/numbers

**The `OptionPropsWithKey` type** previously extended `SelectOptionProps` from the deprecated path. Since that type no longer exists, it was redefined locally:

```tsx
// Before
export interface OptionPropsWithKey extends SelectOptionProps {
  key: string;
}

// After
export interface OptionPropsWithKey {
  key: string;
  value: string;
  label?: string;
}
```

### 2. EmptyState API Restructuring

**Severity: Medium (partially handled by codemods)**

`EmptyStateHeader` and `EmptyStateIcon` are no longer separate components. Their props move directly onto `<EmptyState>`.

**Files affected:**
- `notFound.tsx` (handled by codemod)
- `showScansModal.tsx` (handled by codemod)
- `errorMessage.tsx` (manual fix needed)
- `NoDataEmptyState.tsx` (manual fix needed)
- `StateError.tsx` (manual fix needed)

The codemod handled cases that used `EmptyStateHeader` (PF5 pattern). But files using the older PF4-era pattern (standalone `<Title>` as child of `EmptyState`) were only partially converted -- the codemod wrapped the `<Title>` element inside `titleText={<Title>...</Title>}`, which is incorrect. These needed manual correction:

```tsx
// What the codemod produced (wrong)
<EmptyState titleText={<Title headingLevel="h2" size="lg">{title}</Title>} icon={CubesIcon}>

// Correct PF6 API
<EmptyState titleText={title} headingLevel="h2" icon={CubesIcon}>
```

### 3. Design Token Renames

**Severity: Medium (codemods flag but don't fix)**

PF6 uses a new semantic token naming scheme. The codemods replaced old tokens with `t_temp_dev_tbd` (a bright purple placeholder) and left comments indicating the original token name.

**File: `contextIcon.tsx`**

| PF5 Token | PF6 Token |
|---|---|
| `global_Color_dark_100` | `t_global_icon_color_regular` |
| `global_success_color_100` | `t_global_icon_color_status_success_default` |
| `global_warning_color_100` | `t_global_icon_color_status_warning_default` |
| `global_danger_color_100` | `t_global_icon_color_status_danger_default` |

**File: `StateError.tsx`**

| PF5 Token | PF6 Token |
|---|---|
| `global_danger_color_200` | *(removed -- icon color is now handled by EmptyState's `status` prop or default icon styling)* |

**How to find the right PF6 token:**
Browse `node_modules/@patternfly/react-tokens/dist/esm/` for files matching the semantic purpose. PF6 tokens follow the pattern `t_global_{category}_{semantic_name}`. Color tokens are under `t_global_color_status_*` (for status colors) and `t_global_color_nonstatus_*` (for neutral grays). Icon-specific color tokens are under `t_global_icon_color_*`.

### 4. CSS Variable Renames

**Severity: Low-Medium (not handled by codemods in `.css` files)**

The codemods only process `.tsx`/`.ts` files. CSS files with PF5 variable names required manual updates.

**Files affected:**
- `viewLayoutToolbar.css`: `--pf-v5-global--spacer--sm` became `--pf-t--global--spacer--sm` (note: spacer tokens moved to `--pf-t--` prefix, not `--pf-v6-`)
- `viewLayoutToolbar.css`: `.pf-v5-c-avatar` to `.pf-v6-c-avatar`
- `showSourceConnectionsModal.css`: `.pf-v5-c-table` to `.pf-v6-c-table`, `--pf-v5-c-table__expandable-row-content--PaddingTop` to `--pf-v6-c-table__expandable-row-content--PaddingTop`
- `select-overrides.css`: `.pf-v5-c-select` to `.pf-v6-c-select`

**Warning:** Not all CSS variables follow a simple `v5` to `v6` prefix swap. Spacer/sizing tokens moved to a `--pf-t--` (token) prefix. Always verify the variable exists in the PF6 CSS by searching `node_modules/@patternfly/patternfly/`.

### 5. DropdownList Wrapper Requirement

**Severity: Medium (silent failure in tests)**

In PF6, `Dropdown` requires `DropdownItem` children to be wrapped in `<DropdownList>`. Without it, the dropdown items don't render in the dropdown menu. The codemods do NOT add this wrapper.

**Symptom:** Dropdown toggles work but the menu content is empty when opened. No console errors.

**Fix:** Wrap all `<DropdownItem>` groups in `<DropdownList>`:

```tsx
// Before (PF5 -- items are direct children)
<Dropdown ...>
  <DropdownItem>About</DropdownItem>
</Dropdown>

// After (PF6 -- items must be inside DropdownList)
<Dropdown ...>
  <DropdownList>
    <DropdownItem>About</DropdownItem>
  </DropdownList>
</Dropdown>
```

### 6. OUIA ID Props on MenuToggle

**Severity: Medium (breaks test selectors, silent in production)**

In PF6, `MenuToggle` auto-generates `data-ouia-component-id` attributes (e.g., `OUIA-Generated-MenuToggle-plain-1`). If you pass `data-ouia-component-id` as a regular HTML attribute, the auto-generated value **overwrites** it because PF6 spreads its OUIA props after `otherProps`.

**Symptom:** `document.querySelector('button[data-ouia-component-id="my_id"]')` returns `null` in tests, even though the button renders.

**Fix:** Use the `ouiaId` prop instead of `data-ouia-component-id`:

```tsx
// Before (PF5 -- data attribute worked)
<MenuToggle data-ouia-component-id="help_menu_toggle">

// After (PF6 -- must use ouiaId prop)
<MenuToggle ouiaId="help_menu_toggle">
```

This also applies to `DropdownItem` -- use `ouiaId` instead of `data-ouia-component-id`.

### 7. Dropdown Portal Rendering in Tests

**Severity: Low (test-only)**

PF6's `Dropdown` renders its menu content via `ReactDOM.createPortal` to `document.body` by default (changed from inline rendering in PF5). The content appears asynchronously after the toggle click due to internal `useEffect` and `useState` hooks in the Popper component.

**Symptom:** `screen.getByText('Menu Item')` fails immediately after `user.click(toggle)` because the content hasn't been portaled yet.

**Fix:** Use async queries (`findByText`) instead of sync queries (`getByText`) when checking for dropdown content after a click:

```tsx
// Before (PF5 -- sync query worked)
await user.click(toggleButton);
await user.click(screen.getByText(/About/));

// After (PF6 -- use async query for portaled content)
await user.click(toggleButton);
await user.click(await screen.findByText(/About/));
```

### 8. ToolbarGroup Prop Renames

**Severity: Low (handled by codemods)**

| PF5 Prop | PF6 Prop |
|---|---|
| `variant="icon-button-group"` | `variant="action-group-plain"` |
| `align={{ default: 'alignRight' }}` | `align={{ default: 'alignEnd' }}` |
| `spacer={{ default: 'spacerNone' }}` | `gap={{ default: 'gapNone' }}` |
| `spaceItems={{ default: 'spaceItemsMd' }}` | *(removed, use `gap` instead)* |

### 9. Modal Deprecation

**Severity: Low (handled by codemods)**

The old `Modal` API (with `title`, `actions` props directly on `<Modal>`) moved to `@patternfly/react-core/deprecated`. The codemods updated all import paths. The deprecated Modal is still functional in PF6; it just lives at a different import path. No API changes were needed.

---

## Files Changed Summary

| Category | Count | Files |
|---|---|---|
| Package config | 2 | `package.json`, `package-lock.json` |
| Source files (manual + codemod) | 25 | Component and view `.tsx`/`.ts` files |
| CSS files | 3 | `viewLayoutToolbar.css`, `showSourceConnectionsModal.css`, `select-overrides.css` |
| Test files | 2 | `addSourceModal.test.tsx`, `ExtendedButton.test.tsx`, `viewLayoutToolbarInteractions.test.tsx` |
| Snapshot files | 16 | All `__snapshots__/*.snap` files |

---

## Things to Watch Out For in Future PatternFly Migrations

### Before Starting

1. **Read the full migration guide** at [patternfly.org](https://www.patternfly.org). Not all changes are covered by codemods.
2. **Check if your deprecated imports survive.** PF5 deprecated the old Select/Wizard/etc. to `@patternfly/react-core/deprecated`. PF6 removed Select from that path entirely. Future versions may remove more.
3. **Audit CSS files separately.** Codemods only process TypeScript/JavaScript. CSS files with PF class names or CSS variables must be updated manually.
4. **Audit test files for hardcoded class names.** Any test that queries by PF CSS class (e.g., `.pf-v5-c-button`) will break silently.

### During Migration

5. **Don't trust `t_temp_dev_tbd`.** The codemods insert this placeholder for tokens they can't auto-map. It renders as bright purple (#BC11E0) in the UI. Search for it after running codemods and replace with actual PF6 tokens.
6. **Verify `DropdownList` wrapping.** PF6 silently drops dropdown items that aren't wrapped in `<DropdownList>`. No error is thrown.
7. **Test dropdown interactions, not just rendering.** Snapshot tests pass even if dropdowns can't open. Write interaction tests that click toggles and verify menu content appears.
8. **Use `ouiaId` prop, not `data-ouia-component-id`.** PF6 components auto-generate OUIA IDs that overwrite custom data attributes.
9. **CSS variable naming is inconsistent.** Component-scoped variables use `--pf-v6-c-*` while design tokens use `--pf-t--*`. Don't assume a simple `v5` to `v6` find-and-replace.
10. **EmptyState codemod output needs review.** If your codebase had the older PF4-era `EmptyState` pattern (with `<Title>` as a child), the codemod wraps the entire `<Title>` element inside `titleText`, which is wrong. `titleText` should be a plain string.

### After Migration

11. **Run lint auto-fix.** Codemods often introduce formatting inconsistencies (tabs, quote style, line length violations).
12. **Re-run all snapshots.** PF6 changes the internal DOM structure of nearly every component (class names, OUIA IDs, wrapper elements).
13. **Test portal-dependent interactions.** PF6 renders Dropdown/Select/Tooltip content via portals to `document.body`. Use async queries (`findByText`, `findByRole`) in tests instead of sync queries.
14. **Check for unused imports.** After refactoring EmptyState and Select, old imports like `Title`, `EmptyStateIcon`, `SelectOptionObject` may be left unused. TypeScript catches these if `noUnusedLocals` is enabled; otherwise, ESLint's `no-unused-vars` will flag them.

---

## Verification Results

| Check | Result |
|---|---|
| `npm run test:types` (TypeScript) | Pass (0 errors) |
| `npx jest --roots=./src` (Unit tests) | 262/262 passing |
| Snapshots | 247/247 matching |
| `npm run test:lint` (ESLint) | 0 errors, 6 pre-existing warnings |
