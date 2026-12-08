import {
    AVATAR_SHAPES,
    BUTTON_SIZES,
    CONTENT_WIDTHS,
    DENSITIES,
    DIALOG_TRANSITIONS,
    DIALOG_WIDTHS,
    FIELD_VARIANTS,
    FONT_SIZES,
    HEADER_MODES,
    HEADING_FONTS,
    NAV_LAYOUTS,
    NOTIFICATION_POSITIONS,
    NOTIFICATION_VARIANTS,
    RADIUS_LEVELS,
    ROWS_PER_PAGE,
    SELECTION_COLORS,
    SIDEBAR_MODES,
    SIDEBAR_POSITIONS,
    SIDEBAR_STYLES,
    SPACINGS,
    TAB_ALIGNMENTS,
    TABLE_STRIPES,
    TEXT_CASES,
    TOOLTIP_LOCATIONS,
    VARIANTS,
    type CustomizerSettings
} from '@/config/customizer'
import { capitalize } from '@/composables/string'

export type Option = { title: string; value: string | number }

type Key = keyof CustomizerSettings

export type Control =
    | { type: 'chips'; key: Key; label: string; options: Option[] }
    | { type: 'switch'; key: Key; label: string }
    | { type: 'slider'; key: Key; label: string; min: number; max: number }

export type Section = { id: string; title: string; controls: Control[] }

const toOptions = (values: readonly string[]): Option[] =>
    values.map((value) => ({
        value,
        title: capitalize(value).replace('-', ' ')
    }))

const titled = <T extends string | number>(
    values: readonly T[],
    titles: string[]
): Option[] => values.map((value, i) => ({ value, title: titles[i] }))

const chips = (key: Key, label: string, options: Option[]): Control => ({
    type: 'chips',
    key,
    label,
    options
})
const toggle = (key: Key, label: string): Control => ({
    type: 'switch',
    key,
    label
})

const variants = toOptions(VARIANTS)
const densities = toOptions(DENSITIES)
const colors = toOptions(SELECTION_COLORS)

/**
 * The customizer's sections after Theme and Colors, which have their own
 * layouts. Each control names the setting it changes, so the panel can
 * search them, mark changed sections and reset one section at a time.
 */
export const SECTIONS: Section[] = [
    {
        id: 'layout',
        title: 'Layout',
        controls: [
            chips('navLayout', 'Navigation', toOptions(NAV_LAYOUTS)),
            chips('sidebarMode', 'Sidebar', toOptions(SIDEBAR_MODES)),
            chips(
                'sidebarPosition',
                'Sidebar position',
                toOptions(SIDEBAR_POSITIONS)
            ),
            chips('sidebarStyle', 'Sidebar style', toOptions(SIDEBAR_STYLES)),
            chips('header', 'Header', toOptions(HEADER_MODES)),
            chips('contentWidth', 'Content width', toOptions(CONTENT_WIDTHS)),
            toggle('sidebarFloating', 'Floating sidebar (no edge line)')
        ]
    },
    {
        id: 'variants',
        title: 'Variants',
        controls: [
            chips('buttonVariant', 'Buttons', variants),
            chips('cardVariant', 'Cards', variants),
            chips('fieldVariant', 'Text fields', toOptions(FIELD_VARIANTS)),
            chips('selectVariant', 'Select and autocomplete', [
                { title: 'Same as text fields', value: 'inherit' },
                ...toOptions(FIELD_VARIANTS)
            ]),
            chips('chipVariant', 'Chips', variants),
            chips('alertVariant', 'Alerts', variants)
        ]
    },
    {
        id: 'forms',
        title: 'Buttons and forms',
        controls: [
            chips('buttonSize', 'Button size', toOptions(BUTTON_SIZES)),
            chips(
                'buttonTextCase',
                'Button text',
                titled(TEXT_CASES, ['As written', 'UPPERCASE', 'Capitalized'])
            ),
            chips('selectionColor', 'Checkbox, radio and switch color', colors),
            toggle('fieldClearable', 'Clear button in text fields'),
            toggle('fieldPersistentPlaceholder', 'Always show placeholders'),
            toggle('fieldSingleLine', 'Label inside field (hides once filled)'),
            toggle('switchInset', 'Inset switches'),
            toggle('fileInputChips', 'Show chosen files as chips'),
            toggle('fileInputShowSize', 'Show file sizes'),
            chips(
                'datePickerFirstDay',
                'Week starts on',
                titled([0, 1], ['Sunday', 'Monday'])
            ),
            toggle('datePickerShowWeek', 'Week numbers in date picker'),
            toggle('datePickerAdjacentMonths', 'Show days of nearby months')
        ]
    },
    {
        id: 'data',
        title: 'Tables and lists',
        controls: [
            chips('tableDensity', 'Table density', densities),
            chips(
                'tableRowsPerPage',
                'Rows per page',
                titled(ROWS_PER_PAGE, ROWS_PER_PAGE.map(String))
            ),
            chips('tableStripes', 'Table stripes', toOptions(TABLE_STRIPES)),
            chips('listDensity', 'List density', densities),
            toggle('tableHover', 'Highlight table rows on hover'),
            toggle('tableStickyHeader', 'Keep table header in view'),
            toggle('tableShowCurrentPage', 'Show page number in table footer')
        ]
    },
    {
        id: 'feedback',
        title: 'Feedback and overlays',
        controls: [
            chips(
                'notificationPosition',
                'Notification position',
                toOptions(NOTIFICATION_POSITIONS)
            ),
            chips(
                'notificationDuration',
                'Notification duration',
                titled([2500, 4000, 6000], ['2.5 s', '4 s', '6 s'])
            ),
            chips(
                'notificationVariant',
                'Notification style',
                toOptions(NOTIFICATION_VARIANTS)
            ),
            chips(
                'tooltipLocation',
                'Tooltip position',
                toOptions(TOOLTIP_LOCATIONS)
            ),
            chips(
                'tooltipDelay',
                'Tooltip delay',
                titled([0, 300, 700], ['None', 'Short', 'Long'])
            ),
            chips('dialogWidth', 'Dialog width', toOptions(DIALOG_WIDTHS)),
            chips(
                'dialogTransition',
                'Dialog animation',
                toOptions(DIALOG_TRANSITIONS)
            ),
            chips('progressColor', 'Loading indicator color', colors),
            toggle('badgeBordered', 'Bordered badges'),
            toggle('menuAnimated', 'Animate menus'),
            toggle('dialogScrim', 'Dim page behind dialogs')
        ]
    },
    {
        id: 'navigation',
        title: 'Tabs and avatars',
        controls: [
            chips('tabsAlign', 'Tab alignment', toOptions(TAB_ALIGNMENTS)),
            chips('tabsColor', 'Active tab color', colors),
            toggle('tabsGrow', 'Stretch tabs to full width'),
            chips('avatarShape', 'Avatar shape', toOptions(AVATAR_SHAPES))
        ]
    },
    {
        id: 'appearance',
        title: 'Appearance',
        controls: [
            {
                type: 'slider',
                key: 'radius',
                label: 'Corner radius',
                min: 0,
                max: RADIUS_LEVELS - 1
            },
            {
                type: 'slider',
                key: 'elevation',
                label: 'Card shadow',
                min: 0,
                max: 4
            },
            {
                type: 'slider',
                key: 'fontSize',
                label: 'Font size',
                min: FONT_SIZES[0],
                max: FONT_SIZES[FONT_SIZES.length - 1]
            },
            chips('density', 'Density', densities),
            chips('spacing', 'Page spacing', toOptions(SPACINGS)),
            chips(
                'headingFont',
                'Heading font',
                HEADING_FONTS.map((font) => ({ title: font, value: font }))
            ),
            toggle('cardBorder', 'Card borders')
        ]
    }
]

/** Whether a control, or its section, matches a search. */
export const matches = (query: string, ...texts: string[]) =>
    texts.some((text) => text.toLowerCase().includes(query))

export const controlMatches = (query: string, control: Control) =>
    matches(
        query,
        control.label,
        ...(control.type === 'chips'
            ? control.options.map(({ title }) => title)
            : [])
    )
