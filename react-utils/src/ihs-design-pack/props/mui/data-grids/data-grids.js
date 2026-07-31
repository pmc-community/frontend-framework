import { alpha } from "@mui/material/styles";

export const defaultDataGridProps = (options) => {
    return (
        {
            initialState: {
                pagination: {
                    paginationModel: {
                        pageSize: options.pageSize ?? 5,
                    },
                }
            },

            pageSizeOptions: options.pageSizeOptions ?? [5,10, 25, 50, 100],

            disableRowSelectionOnClick: false,
            showToolbar: true,

            // slotProps can be used to pass props and styles (with sx) to grid's components
            slotProps: {
                        
                basePopper: {
                    // next line will prevent accessibility focus warnings in browser console 
                    // but the filter box will be cut for narrow grids
                    //disablePortal: true, 
                },
                toolbar: {
                    printOptions: {
                        disableToolbarButton: true, // <-- remove print to PDF
                    },
                }
            },

            // correction of 1rem margin bottom that makes the elements to not be vertically centered
            // and wrap texts in cells
            // sets striped rows
            // bold cols headers
            sx: (theme) =>({
                "& .MuiTablePagination-selectLabel": {
                    marginBottom: 0,
                },
                "& .MuiTablePagination-displayedRows": {
                    marginBottom: 0,
                },
                "& .MuiDataGrid-cell": {
                    whiteSpace: "normal",
                    wordBreak: "break-word",
                    lineHeight: "1.4 !important",
                    alignItems: "flex-start",
                    display: "flex",
                    py: 1,
                },
                "& .MuiDataGrid-columnHeaderTitle": {
                    fontWeight: 600,
                },    
                "& .odd": {
                    backgroundColor: alpha(theme.palette.text.primary, 0.03),
                },
                "& .odd:hover": {
                    backgroundColor: alpha(theme.palette.primary.main, 0.08),
                },
                "& .Mui-selected.odd": {
                    backgroundColor: alpha(theme.palette.primary.main, 0.16),
                    "&:hover": {
                        backgroundColor: alpha(theme.palette.primary.main, 0.22),
                    },
                },
                ...(options.verticalBorders && {
                    "& .MuiDataGrid-cell": {
                        borderRight: "1px solid",
                        borderColor: "divider",
                    },
                }),                            
            })
        }
    )
}