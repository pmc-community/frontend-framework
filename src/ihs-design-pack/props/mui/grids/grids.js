// Converts "items per row" -> MUI's "columns spanned" (out of 12), clamped to a valid span.
const spanFromItemsPerRow = (itemsPerRow) => {
    const span = Math.round(12 / itemsPerRow);
    return Math.min(12, Math.max(1, span));
};

// Clamps any breakpoint span to a valid 1–12 range
const clampSpan = (span) => Math.min(12, Math.max(1, Math.round(span)));

export const responsiveGridProps = (cols, overrides = {}) => {
    const span = clampSpan(cols);

    // Default responsive curve: full width on mobile, half width on sm,
    // then the actual requested span from md upward.
    const spans = {
        xs: 12,
        sm: clampSpan(Math.max(span, 6)), // at least half-width on sm, or the span itself if wider
        md: span,
        lg: span,
        xl: span,
        ...overrides, // let callers override any breakpoint directly
    };

    const size = Object.fromEntries(
        Object.entries(spans).map(([bp, s]) => [bp, clampSpan(s)])
    );

    return { size };
};
export const responsiveGridContainerProps = {
    container: true,
    spacing:{ 
        xs: 2, 
        md: 3
    }, 
    columns: { 
        xs: 1, 
        sm: 2, 
        md: 12 
    }
}