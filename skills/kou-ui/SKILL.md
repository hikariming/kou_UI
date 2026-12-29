---
name: kou-ui
description: Apply the kou_UI look (dark tray, one rounded sheet, compact sidebar, thin rules, monospaced numbers, orange accent) with @kou-ui/react, @kou-ui/vue or @kou-ui/tokens. Use when building, restyling or reviewing enterprise dashboards, admin panels, data tables, docs sites or internal tools.
---

# kou_UI

kou_UI is for industrial and serious enterprise software, where misreading a number has consequences. It takes restraint and softness from Kyoto, and composition from the seal carving of the Xiling Seal Society (西泠印社): arrange the content first, then place one seal.

A page is mounted like a scroll: a tray (dark by default; a light one works too) frames one sheet of paper, and everything on the sheet is divided by thin lines. If a screen could pass for a stock admin template (white top bar, grey page, grid of bordered cards), it is wrong.

## 1. The frame

Use `<KouAppShell>`. It gives you all of this:

- **Tray**: `--sh-bg` fills the window and shows 8px above, right of and below the sheet.
- **Sheet**: one container, `--vp-bg`, 10px radius. The sheet scrolls; the tray never does.
- **Sidebar**: 232px wide, 60px collapsed. 12px text, 14px line icons, 29px rows, counts at the right in monospace, and a 2px light bar on the current item.
- **Sidebar order**: brand, search (⌘K), grouped navigation, then account and theme controls at the bottom. Children hang off a thin vertical line; only the current group stays open.
- **Sheet header**: `<KouViewportHeader>` with a 12px breadcrumb at the left and the page's buttons at the right. No second title bar and no global top navigation.
- **Small screens**: the sidebar becomes a dark drawer with search at the top. Put essential controls in `mobileActions`.
- **Icons**: for machines, project work and finance use `@kou-ui/react/icons` or `@kou-ui/vue/icons` (0.0.5 and later), e.g. `<KouIconRobotArm size={14} />`; `KOU_ICON_SETS` in `@kou-ui/tokens/icons` lists all ids. Add `seal` only where the icon stands alone, not in menus. Use Lucide for general icons. Do not mix in other sets.
- **Touch**: library controls grow to about 44px by themselves on touch screens. Give your own icon buttons `kou-touch` (grows) or small text links `kou-hit` (looks the same, larger tap area). Fields use 16px text there, so iPhones do not zoom.
- **Phone layout**: put the main action within thumb reach at the bottom, show figures two per row, and never rely on dragging alone.

```tsx
<KouAppShell
  pageKey={page}
  sidebar={{
    brandName: "Plant A",
    items: [
      { id: "overview", label: "Overview", icon: <Gauge size={14} /> },
      { id: "orders", group: "Work", label: "Orders", icon: <List size={14} />, badge: 23 }
    ],
    activeId: page,
    onSelect: setPage,
    onOpenCommand: openSearch,
    footer: <KouAccentPicker className="kou-menu-item w-7 h-7" />
  }}
>
  <KouViewportHeader category="Work" title="Orders" primaryAction={{ label: "New order", onClick: create }} />
  <div className="kou-on-canvas px-8 pt-6 pb-10 space-y-8">{/* sections */}</div>
</KouAppShell>
```

In Vue the components have the same names. Values use `v-model` (`v-model:open` for modals and drawers, `v-model:page`, `v-model:checked-keys`), callbacks are events, passed-in content is a slot, and icons are passed as components (`:icon="Gauge"`). `sidebar` holds only data:

```vue
<KouAppShell :page-key="page" :sidebar="{ brandName: 'Plant A', items, activeId: page }" @select="page = $event" @open-command="searchOpen = true">
  <template #sidebarFooter><KouAccentPicker class="kou-menu-item w-7 h-7" /></template>
  <KouViewportHeader category="Work" title="Orders" :primary-action="{ label: 'New order', onClick: create }" />
  <div class="kou-on-canvas px-8 pt-6 pb-10 space-y-8"><!-- sections --></div>
</KouAppShell>
```

Add `kou-on-canvas` to the content wrapper. Without it, menu items placed on the sheet keep the light text meant for the tray.

## 2. Rules for the sheet

1. **One seal per page**: at most one `<KouButton variant="primary">`. Other buttons use `secondary` or `ghost`.
2. **Lines, not boxes**: `<KouCard>` is a plain section under a single rule. Use `variant="boxed"` only for separate objects, such as board cards, gallery items or a wall display. Never nest cards. Leave 32px between sections and 40px between columns.
3. **Lead with one number in reports**: use `<KouFocalMetric>`, with its supporting figures as a ruled list beside it. Daily dashboards may use one row of up to four metrics.
4. **Monospaced numbers**: put `.kou-tabular` on numbers, IDs, dates and times. It sets a monospaced font as well as aligned digits. Do not put it on running text.
5. **Small, clear type**: 12px navigation and labels, 13px section titles and table text, 24px page titles in documents, 56px focal numbers. Nothing below 12px, chart axes included.
6. **Mark only exceptions**: use `<KouChip>` for status and `<KouProgressRing>` for progress. Add `alertDot` only when something is wrong. Red means a problem, nothing else. No coloured pills.
7. **One colour in charts**: charts default to shades of `--accent`. Use `palette="series"` only for unrelated groups, five at most. Never use two y-axes.
8. **Use the library controls**: `<KouSelect>`, `<KouDatePicker>` and `<KouDateRangePicker>` instead of native ones. Pass `loading` to `<KouButton>` and `<KouDataTable>` while waiting.
   Also in 0.0.6 and later: `<KouNumberInput>` with a `unit` for quantities and measurements, `<KouTimePicker>`, `<KouMultiSelect>`, `<KouTreeSelect>` for sites and machines, `<KouTransfer>` for assigning people or rights, `<KouTree>`, and `<KouList>` for records that are read one by one. Use `<KouSelect searchable>` for long lists and `<KouAutocomplete>` when a new value may be typed. Show inspection photos and drawings with `<KouImage>`, sections of a long page with `<KouAnchor>`, and names on internal documents with `<KouWatermark>`.
   In 0.0.7 and later: `<KouTagInput>` for several typed values such as batch numbers, `<KouMention>` with `findMentions()` to notify people, `<KouCodeInput>` for short codes, `<KouSplit>` for a list beside its details on wide screens, `<KouComment>` for discussions, and `<KouCarousel>` for step-by-step instructions, never for content people must not miss.
   Report the result of an action with `useKouToast()` (one `<KouToastProvider>` near the root) and offer an undo where you can. Ask before a deletion with `<KouPopconfirm danger>`. Name icon-only buttons with `<KouTooltip>` plus `aria-label`. Fill empty and loading areas with `<KouEmpty>` and `<KouSkeleton>`.
   For an assistant, build the page from `<KouChat>`, `<KouChatMessage>` and `<KouComposer>` (0.0.6 and later). Show where an answer comes from with `sources`, and put every change the assistant wants to make in a `<KouChatAction>` for a person to confirm. Put the model and thinking effort in the `pickers` of `<KouComposer>`. Show answers with `<KouMarkdown>` from `@kou-ui/react/markdown` or `@kou-ui/vue/markdown`; it never renders raw HTML. Pictures load from any address, so pass `allowImage` when the text may be influenced by outsiders.
9. **Shadows only for floating layers**: use `--vp-raised` with `--shadow-pop`. No gradients, glows or glass effects.
10. **Motion explains a change**: about 0.2s, for rows that move or values that update. No decorative animation.

## 3. Themes

Import `@kou-ui/react/styles.css` or `@kou-ui/vue/styles.css` (Tailwind 4 projects: import `@kou-ui/tokens/styles.css` and add `@source` for that package's `dist` instead) and wrap the app in `<KouThemeProvider defaultTheme="kou-light">`:

| Theme | Tray | Sheet | Accent |
| :--- | :--- | :--- | :--- |
| `kou-light` (default) | `#111317` | `#ffffff` | `#b04c06` orange |
| `kou-dark` | `#08090b` | `#17181c` | `#ee9550` orange |

Keep orange unless the user asks for another colour. `KOU_ACCENTS` in `@kou-ui/tokens` lists the tested choices, `<KouAccentPicker>` lets people switch, and `setAccent(hex)` applies one in both modes. The tray works the same way: `KOU_SIDEBARS` lists tested colours, `setSidebar(hex)` applies one, and `<KouAccentPicker sidebar>` offers both (0.0.3 and later).

Built-in texts are Simplified Chinese by default. For another language pass a locale: `import { en } from "@kou-ui/react/locales"` (or `@kou-ui/vue/locales`), then `<KouThemeProvider locale={en}>`. 20 languages are included (0.0.4 and later).

Switch modes with `const { mode, setMode } = useKouTheme()`. Use `--accent-ink` for accent-coloured text and `--accent-soft` for tinted backgrounds. Do not mix your own tints: blending the accent with white turns it grey.

For custom brand colours without a provider, or in plain HTML, call `createThemeTokens({ sidebar, canvas, accent })` or `applyThemeVariables(el, seeds)` from `@kou-ui/tokens`.

## 4. Before you finish

- The tray is visible on three sides and only the sheet scrolls.
- There is one primary button, and no card inside another card.
- Numbers are monospaced and line up in columns.
- All text is readable in both light and dark mode.
- On a phone every control is easy to tap, and nothing important needs dragging or hovering.
- At 375px wide nothing scrolls sideways, except wide tables inside their own container.
