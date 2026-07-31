import Grid from '@mui/material/Grid';

import { HOCBuild } from '../../../helpers/HOCBuilder';
import { responsiveGridProps, responsiveGridContainerProps } from '../../../props/mui/grids/grids';

const cols = Array.from({ length: 12 }, (_, i) => i + 1);

const grids = cols.reduce((acc, n) => {
    acc[`ResponsiveGrid${n}Cols`] = HOCBuild(responsiveGridProps(n))(Grid);
    return acc;
}, {});

export const {
    ResponsiveGrid1Cols,
    ResponsiveGrid2Cols,
    ResponsiveGrid3Cols,
    ResponsiveGrid4Cols,
    ResponsiveGrid5Cols,
    ResponsiveGrid6Cols,
    ResponsiveGrid7Cols,
    ResponsiveGrid8Cols,
    ResponsiveGrid9Cols,
    ResponsiveGrid10Cols,
    ResponsiveGrid11Cols,
    ResponsiveGrid12Cols,
} = grids;

export const ResponsiveGridContainer = HOCBuild(responsiveGridContainerProps)(Grid);
