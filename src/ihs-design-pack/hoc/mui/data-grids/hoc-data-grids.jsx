import Box from '@mui/material/Box';
import { DataGrid,  Toolbar, QuickFilter, } from "@mui/x-data-grid";

import { HOCBuild, defaultDataGrid } from '../../../helpers/HOCBuilder';
import { defaultDataGridProps } from '../../../props/mui/data-grids/data-grids';

export const DefaultDataGrid = defaultDataGrid(
    defaultDataGridProps({
        pageSize: 5,
        pageSizeOptions: [5,10,25,50,100],
        verticalBorders: false
    })
)(DataGrid);

export const DefaultDataGridWithVerticalBorders = defaultDataGrid(
    defaultDataGridProps({
        pageSize: 5,
        pageSizeOptions: [5,10,25,50,100],
        verticalBorders: true
    })
)(DataGrid);

